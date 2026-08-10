import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_MANAGE_PLANNING } from "@/lib/roles";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; epicId: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, epicId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_MANAGE_PLANNING);
    if (!isAuthorized) return forbidden();

    const epic = await prisma.epic.findFirst({
      where: { id: epicId, projectId }
    });

    if (!epic) return notFound("Epic not found.");

    const body = await request.json();
    const {
      title,
      description,
      statusId,
      priority,
      progress,
      assigneeId,
      startDate,
      dueDate,
      closedAt: requestedClosedAt,
      storyPoints,
      labels,
    } = body;

    // Validate statusId if provided
    if (statusId) {
      const state = await prisma.workflowState.findFirst({
        where: { id: statusId, projectId }
      });
      if (!state) return badRequest("Invalid statusId for this project.");
    }

    let closedAt = epic.closedAt;
    if (requestedClosedAt !== undefined) {
      closedAt = requestedClosedAt ? new Date(requestedClosedAt) : null;
    } else if (statusId && statusId !== epic.statusId) {
      const targetState = await prisma.workflowState.findUnique({
        where: { id: statusId }
      });
      closedAt = targetState?.isTerminal ? new Date() : null;
    }

    const updated = await prisma.epic.update({
      where: { id: epicId },
      data: {
        title: title !== undefined ? title.trim() : epic.title,
        description: description !== undefined ? description?.trim() : epic.description,
        statusId: statusId !== undefined ? statusId : epic.statusId,
        priority: priority !== undefined ? priority : epic.priority,
        progress: progress !== undefined ? Number(progress) : epic.progress,
        assigneeId: assigneeId !== undefined ? assigneeId : epic.assigneeId,
        startDate: startDate !== undefined ? (startDate ? new Date(startDate) : null) : epic.startDate,
        dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : epic.dueDate,
        storyPoints: storyPoints !== undefined ? (storyPoints ? Number(storyPoints) : null) : epic.storyPoints,
        labels: labels !== undefined ? labels : epic.labels,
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
    console.error("Update epic error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, epicId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_MANAGE_PLANNING);
    if (!isAuthorized) return forbidden();

    const epic = await prisma.epic.findFirst({
      where: { id: epicId, projectId }
    });

    if (!epic) return notFound("Epic not found.");

    // Check if stories are linked to Epic
    const linkedStories = await prisma.userStory.count({
      where: { epicId }
    });

    if (linkedStories > 0) {
      return badRequest("Cannot delete epic because it has linked User Stories. Remove links or delete stories first.");
    }

    await prisma.epic.delete({
      where: { id: epicId }
    });

    return NextResponse.json({ message: "Epic successfully deleted." });

  } catch (error: any) {
    console.error("Delete epic error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
