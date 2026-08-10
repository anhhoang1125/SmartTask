import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; sprintId: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, sprintId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, [
      "owner",
      "admin",
      "member",
    ]);
    if (!isAuthorized) return forbidden();

    const sprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
    if (!sprint || sprint.projectId !== projectId) {
      return notFound("Không tìm thấy Sprint");
    }

    const body = await request.json();
    const { issueId, issueIds, issueType, action } = body; // action: "assign" | "unassign"

    const targetIds: string[] = issueIds
      ? Array.isArray(issueIds) ? issueIds : [issueIds]
      : issueId ? [issueId] : [];

    if (targetIds.length === 0) {
      return badRequest("Cần truyền issueId hoặc issueIds");
    }

    const targetSprintId = action === "unassign" ? null : sprintId;
    const type = (issueType || "task").toLowerCase();

    if (type === "task") {
      await prisma.task.updateMany({
        where: { id: { in: targetIds }, projectId },
        data: { sprintId: targetSprintId },
      });
    } else if (type === "bug") {
      await prisma.bug.updateMany({
        where: { id: { in: targetIds }, projectId },
        data: { sprintId: targetSprintId },
      });
    } else if (type === "story") {
      await prisma.userStory.updateMany({
        where: { id: { in: targetIds }, projectId },
        data: { sprintId: targetSprintId },
      });
    } else if (type === "epic") {
      await prisma.epic.updateMany({
        where: { id: { in: targetIds }, projectId },
        data: { sprintId: targetSprintId },
      });
    } else {
      return badRequest("Loại issue không hợp lệ (task, bug, story, epic)");
    }

    return NextResponse.json({
      message: `Đã ${action === "unassign" ? "gỡ" : "gán"} công việc ${action === "unassign" ? "khỏi" : "vào"} Sprint thành công`,
      count: targetIds.length,
    });
  } catch (error: any) {
    console.error("Sprint issue assignment error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
