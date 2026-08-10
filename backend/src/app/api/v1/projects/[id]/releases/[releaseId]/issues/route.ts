import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; releaseId: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, releaseId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, [
      "owner",
      "admin",
      "member",
    ]);
    if (!isAuthorized) return forbidden();

    const release = await prisma.release.findFirst({
      where: { id: releaseId, projectId },
    });
    if (!release) return notFound("Release không tồn tại");

    const body = await request.json();
    const { issueId, issueIds, issueType, action } = body;

    const targetIds: string[] = Array.isArray(issueIds)
      ? issueIds
      : issueId
      ? [issueId]
      : [];

    if (targetIds.length === 0) {
      return badRequest("Cần chỉ định issueId hoặc issueIds");
    }

    const type = (issueType || "task").toLowerCase();
    const targetReleaseId = action === "unassign" ? null : releaseId;

    if (type === "task") {
      await prisma.task.updateMany({
        where: { id: { in: targetIds }, projectId },
        data: { releaseId: targetReleaseId },
      });
    } else if (type === "bug") {
      await prisma.bug.updateMany({
        where: { id: { in: targetIds }, projectId },
        data: { releaseId: targetReleaseId },
      });
    } else if (type === "story") {
      await prisma.userStory.updateMany({
        where: { id: { in: targetIds }, projectId },
        data: { releaseId: targetReleaseId },
      });
    } else if (type === "epic") {
      await prisma.epic.updateMany({
        where: { id: { in: targetIds }, projectId },
        data: { releaseId: targetReleaseId },
      });
    } else {
      return badRequest("Loại issue không hợp lệ (hợp lệ: task, bug, story, epic)");
    }

    return NextResponse.json({
      message: `Đã ${action === "unassign" ? "gỡ" : "gán"} release thành công cho ${targetIds.length} issue(s)`,
    });
  } catch (error: any) {
    console.error("Assign release error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
