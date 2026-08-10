import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; taskId: string; subtaskId: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, taskId, subtaskId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, ["owner", "admin", "member"]);
    if (!isAuthorized) return forbidden();

    const subtask = await prisma.subtask.findFirst({
      where: { id: subtaskId, taskId, projectId }
    });

    if (!subtask) return notFound("Subtask not found.");

    const body = await request.json();
    const {
      title,
      description,
      statusId,
      priority,
      progress,
      assigneeId,
      estimatedHours,
      loggedHours,
      dueDate,
      closedAt: requestedClosedAt,
    } = body;

    // Validate statusId
    if (statusId) {
      const state = await prisma.workflowState.findFirst({
        where: { id: statusId, projectId }
      });
      if (!state) return badRequest("Invalid statusId for this project.");
    }

    let closedAt = subtask.closedAt;
    if (requestedClosedAt !== undefined) {
      closedAt = requestedClosedAt ? new Date(requestedClosedAt) : null;
    } else if (statusId && statusId !== subtask.statusId) {
      const targetState = await prisma.workflowState.findUnique({
        where: { id: statusId }
      });
      closedAt = targetState?.isTerminal ? new Date() : null;
    }

    const updated = await prisma.subtask.update({
      where: { id: subtaskId },
      data: {
        title: title !== undefined ? title.trim() : subtask.title,
        description: description !== undefined ? description?.trim() : subtask.description,
        statusId: statusId !== undefined ? statusId : subtask.statusId,
        priority: priority !== undefined ? priority : subtask.priority,
        progress: progress !== undefined ? Number(progress) : subtask.progress,
        assigneeId: assigneeId !== undefined ? assigneeId : subtask.assigneeId,
        estimatedHours: estimatedHours !== undefined ? (estimatedHours ? Number(estimatedHours) : null) : subtask.estimatedHours,
        loggedHours: loggedHours !== undefined ? (loggedHours ? Number(loggedHours) : 0) : subtask.loggedHours,
        dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : subtask.dueDate,
        closedAt,
        updatedAt: new Date()
      },
      include: {
        status: true,
        assignee: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        }
      }
    });

    return NextResponse.json(updated);

  } catch (error: any) {
    console.error("Update subtask error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, taskId, subtaskId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, ["owner", "admin", "member"]);
    if (!isAuthorized) return forbidden();

    const subtask = await prisma.subtask.findFirst({
      where: { id: subtaskId, taskId, projectId }
    });

    if (!subtask) return notFound("Subtask not found.");

    await prisma.subtask.delete({
      where: { id: subtaskId }
    });

    return NextResponse.json({ message: "Subtask successfully deleted." });

  } catch (error: any) {
    console.error("Delete subtask error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
