import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_CREATE_BUG, CAN_MANAGE_PLANNING } from "@/lib/roles";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

const BUG_SEVERITIES = new Set(["blocker", "critical", "major", "minor"]);

interface RouteParams {
  params: Promise<{ id: string; bugId: string }>;
}

const bugInclude = {
  status: true,
  story: { select: { id: true, title: true, storyKey: true } },
  linkedTask: { select: { id: true, title: true, taskKey: true } },
  assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
  reporter: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
} as const;

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, bugId } = await params;

  try {
    // Developer/Tester được cập nhật bug; Viewer bị chặn
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_CREATE_BUG);
    if (!isAuthorized) return forbidden();

    const bug = await prisma.bug.findFirst({ where: { id: bugId, projectId } });
    if (!bug) return notFound("Bug not found.");

    const body = await request.json();
    const {
      title,
      description,
      storyId,
      linkedTaskId,
      statusId,
      priority,
      severity,
      assigneeId,
      estimatedHours,
      loggedHours,
      startDate,
      dueDate,
      closedAt: requestedClosedAt,
      labels,
    } = body;

    if (severity !== undefined && !BUG_SEVERITIES.has(severity)) {
      return badRequest("Invalid severity.");
    }

    if (statusId) {
      const state = await prisma.workflowState.findFirst({ where: { id: statusId, projectId } });
      if (!state) return badRequest("Invalid statusId for this project.");
    }

    if (storyId) {
      const story = await prisma.userStory.findFirst({ where: { id: storyId, projectId } });
      if (!story) return badRequest("Invalid storyId for this project.");
    }

    if (linkedTaskId) {
      const linkedTask = await prisma.task.findFirst({
        where: { id: linkedTaskId, projectId, type: "task" },
      });
      if (!linkedTask) return badRequest("Invalid linkedTaskId for this project.");
    }

    let closedAt = bug.closedAt;
    if (requestedClosedAt !== undefined) {
      closedAt = requestedClosedAt ? new Date(requestedClosedAt) : null;
    } else if (statusId && statusId !== bug.statusId) {
      const targetState = await prisma.workflowState.findUnique({ where: { id: statusId } });
      closedAt = targetState?.isTerminal ? new Date() : null;
    }

    const updated = await prisma.bug.update({
      where: { id: bugId },
      data: {
        title: title !== undefined ? title.trim() : bug.title,
        description: description !== undefined ? description?.trim() : bug.description,
        storyId: storyId !== undefined ? storyId || null : bug.storyId,
        linkedTaskId: linkedTaskId !== undefined ? linkedTaskId || null : bug.linkedTaskId,
        statusId: statusId !== undefined ? statusId : bug.statusId,
        priority: priority !== undefined ? priority : bug.priority,
        severity: severity !== undefined ? severity : bug.severity,
        assigneeId: assigneeId !== undefined ? assigneeId : bug.assigneeId,
        estimatedHours:
          estimatedHours !== undefined
            ? estimatedHours
              ? Number(estimatedHours)
              : null
            : bug.estimatedHours,
        loggedHours:
          loggedHours !== undefined ? (loggedHours ? Number(loggedHours) : 0) : bug.loggedHours,
        startDate: startDate !== undefined ? (startDate ? new Date(startDate) : null) : bug.startDate,
        dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : bug.dueDate,
        labels: labels !== undefined ? labels : bug.labels,
        closedAt,
        resolvedAt: closedAt,
        updatedAt: new Date(),
      },
      include: bugInclude,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update bug error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, bugId } = await params;

  try {
    // Chỉ Admin/PM mới được xóa Bug
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_MANAGE_PLANNING);
    if (!isAuthorized) return forbidden();

    const bug = await prisma.bug.findFirst({ where: { id: bugId, projectId } });
    if (!bug) return notFound("Bug not found.");

    await prisma.bug.delete({ where: { id: bugId } });

    return NextResponse.json({ message: "Bug successfully deleted." });
  } catch (error) {
    console.error("Delete bug error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
