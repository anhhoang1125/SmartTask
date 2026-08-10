import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_MANAGE_PLANNING } from "@/lib/roles";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; sprintId: string }>;
}

const issueInclude = {
  status: { select: { id: true, name: true, color: true, category: true, isTerminal: true } },
  assignee: { select: { id: true, fullName: true, avatarUrl: true } },
};

export async function GET(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, sprintId } = await params;

  try {
    const isMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: user.id } },
    });
    if (!isMember) return forbidden();

    const sprint = await prisma.sprint.findUnique({
      where: { id: sprintId },
      include: {
        tasks: { include: issueInclude },
        bugs: { include: issueInclude },
        stories: { include: issueInclude },
        epics: { include: issueInclude },
      },
    });

    if (!sprint || sprint.projectId !== projectId) {
      return notFound("Không tìm thấy Sprint");
    }

    const issues = [
      ...sprint.tasks.map((t) => ({ ...t, issueCategory: "task" })),
      ...sprint.bugs.map((b) => ({ ...b, issueCategory: "bug" })),
      ...sprint.stories.map((s) => ({ ...s, issueCategory: "story" })),
      ...sprint.epics.map((e) => ({ ...e, issueCategory: "epic" })),
    ];

    const totalIssues = issues.length;
    let completedIssues = 0;
    issues.forEach((i) => {
      if (i.status?.isTerminal || i.status?.category === "DONE") {
        completedIssues++;
      }
    });

    const progress = totalIssues > 0 ? Math.round((completedIssues / totalIssues) * 100) : 0;

    return NextResponse.json({
      ...sprint,
      issues,
      totalIssues,
      completedIssues,
      progress,
    });
  } catch (error: any) {
    console.error("Get sprint detail error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, sprintId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_MANAGE_PLANNING);
    if (!isAuthorized) return forbidden();

    const existingSprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
    if (!existingSprint || existingSprint.projectId !== projectId) {
      return notFound("Không tìm thấy Sprint");
    }

    const body = await request.json();
    const { name, goal, status, startDate, endDate } = body;

    if (name !== undefined && (!name || typeof name !== "string" || !name.trim())) {
      return badRequest("Tên Sprint không được để trống");
    }

    // If starting a sprint, ensure no other sprint is currently active
    if (status === "active" && existingSprint.status !== "active") {
      const activeSprint = await prisma.sprint.findFirst({
        where: { projectId, status: "active", NOT: { id: sprintId } },
      });
      if (activeSprint) {
        return badRequest(`Dự án đã có Sprint "${activeSprint.name}" đang chạy. Vui lòng đóng Sprint đó trước.`);
      }
    }

    const updatedSprint = await prisma.sprint.update({
      where: { id: sprintId },
      data: {
        ...(name && { name: name.trim() }),
        ...(goal !== undefined && { goal: goal ? String(goal).trim() : null }),
        ...(status && ["future", "active", "completed"].includes(status) && { status }),
        ...(startDate !== undefined && { startDate: startDate ? new Date(startDate) : null }),
        ...(endDate !== undefined && { endDate: endDate ? new Date(endDate) : null }),
        ...(status === "completed" && !existingSprint.completedAt && { completedAt: new Date() }),
      },
    });

    return NextResponse.json(updatedSprint);
  } catch (error: any) {
    console.error("Update sprint error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, sprintId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_MANAGE_PLANNING);
    if (!isAuthorized) return forbidden();

    const existingSprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
    if (!existingSprint || existingSprint.projectId !== projectId) {
      return notFound("Không tìm thấy Sprint");
    }

    // Safely delete Sprint; relations (tasks, bugs, etc.) will have sprintId set to null
    await prisma.sprint.delete({ where: { id: sprintId } });

    return NextResponse.json({ message: "Đã xóa Sprint thành công" });
  } catch (error: any) {
    console.error("Delete sprint error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
