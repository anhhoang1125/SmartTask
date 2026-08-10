import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_CREATE_TASK, CAN_MANAGE_PLANNING } from "@/lib/roles";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; taskId: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, taskId } = await params;

  try {
    // Developer/Tester được cập nhật task; Viewer bị chặn
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_CREATE_TASK);
    if (!isAuthorized) return forbidden();

    const task = await prisma.task.findFirst({
      where: { id: taskId, projectId }
    });

    if (!task) return notFound("Task not found.");

    const body = await request.json();
    const {
      title,
      description,
      storyId,
      statusId,
      priority,
      progress,
      type,
      assigneeId,
      estimatedHours,
      loggedHours,
      remainingHours,
      startDate,
      dueDate,
      closedAt: requestedClosedAt,
      labels,
    } = body;

    // Validate statusId
    if (statusId) {
      const state = await prisma.workflowState.findFirst({
        where: { id: statusId, projectId }
      });
      if (!state) return badRequest("Invalid statusId for this project.");
    }

    // Validate storyId
    if (storyId) {
      const story = await prisma.userStory.findFirst({
        where: { id: storyId, projectId }
      });
      if (!story) return badRequest("Invalid storyId for this project.");
    }

    let closedAt = task.closedAt;
    if (requestedClosedAt !== undefined) {
      closedAt = requestedClosedAt ? new Date(requestedClosedAt) : null;
    } else if (statusId && statusId !== task.statusId) {
      const targetState = await prisma.workflowState.findUnique({
        where: { id: statusId }
      });
      closedAt = targetState?.isTerminal ? new Date() : null;
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: {
        title: title !== undefined ? title.trim() : task.title,
        description: description !== undefined ? description?.trim() : task.description,
        storyId: storyId !== undefined ? storyId : task.storyId,
        statusId: statusId !== undefined ? statusId : task.statusId,
        priority: priority !== undefined ? priority : task.priority,
        progress: progress !== undefined ? Number(progress) : task.progress,
        type: type !== undefined ? type : task.type,
        assigneeId: assigneeId !== undefined ? assigneeId : task.assigneeId,
        estimatedHours: estimatedHours !== undefined ? (estimatedHours ? Number(estimatedHours) : null) : task.estimatedHours,
        loggedHours: loggedHours !== undefined ? (loggedHours ? Number(loggedHours) : 0) : task.loggedHours,
        remainingHours: remainingHours !== undefined ? (remainingHours ? Number(remainingHours) : null) : task.remainingHours,
        startDate: startDate !== undefined ? (startDate ? new Date(startDate) : null) : task.startDate,
        dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : task.dueDate,
        labels: labels !== undefined ? labels : task.labels,
        closedAt,
        updatedAt: new Date()
      },
      include: {
        status: true,
        story: { select: { id: true, title: true, storyKey: true } },
        assignee: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        }
      }
    });

    return NextResponse.json(updated);

  } catch (error: any) {
    console.error("Update task error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, taskId } = await params;

  try {
    // Chỉ Admin/PM mới được xóa Task
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_MANAGE_PLANNING);
    if (!isAuthorized) return forbidden();

    const task = await prisma.task.findFirst({
      where: { id: taskId, projectId }
    });

    if (!task) return notFound("Task not found.");

    // Check if subtasks are linked
    const linkedSubtasks = await prisma.subtask.count({
      where: { taskId }
    });

    if (linkedSubtasks > 0) {
      return badRequest("Cannot delete task because it has linked Subtasks. Delete subtasks first.");
    }

    await prisma.task.delete({
      where: { id: taskId }
    });

    return NextResponse.json({ message: "Task successfully deleted." });

  } catch (error: any) {
    console.error("Delete task error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
