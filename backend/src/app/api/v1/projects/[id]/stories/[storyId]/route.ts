import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_MANAGE_PLANNING } from "@/lib/roles";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; storyId: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, storyId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_MANAGE_PLANNING);
    if (!isAuthorized) return forbidden();

    const story = await prisma.userStory.findFirst({
      where: { id: storyId, projectId }
    });

    if (!story) return notFound("User Story not found.");

    const body = await request.json();
    const {
      title,
      description,
      acceptanceCriteria,
      epicId,
      statusId,
      priority,
      progress,
      assigneeId,
      storyPoints,
      labels,
      startDate,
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

    // Validate epicId
    if (epicId) {
      const epic = await prisma.epic.findFirst({
        where: { id: epicId, projectId }
      });
      if (!epic) return badRequest("Invalid epicId for this project.");
    }

    let closedAt = story.closedAt;
    if (requestedClosedAt !== undefined) {
      closedAt = requestedClosedAt ? new Date(requestedClosedAt) : null;
    } else if (statusId && statusId !== story.statusId) {
      const targetState = await prisma.workflowState.findUnique({
        where: { id: statusId }
      });
      closedAt = targetState?.isTerminal ? new Date() : null;
    }

    const updated = await prisma.userStory.update({
      where: { id: storyId },
      data: {
        title: title !== undefined ? title.trim() : story.title,
        description: description !== undefined ? description?.trim() : story.description,
        acceptanceCriteria: acceptanceCriteria !== undefined ? acceptanceCriteria?.trim() : story.acceptanceCriteria,
        epicId: epicId !== undefined ? epicId : story.epicId,
        statusId: statusId !== undefined ? statusId : story.statusId,
        priority: priority !== undefined ? priority : story.priority,
        progress: progress !== undefined ? Number(progress) : story.progress,
        assigneeId: assigneeId !== undefined ? assigneeId : story.assigneeId,
        storyPoints: storyPoints !== undefined ? (storyPoints ? Number(storyPoints) : null) : story.storyPoints,
        labels: labels !== undefined ? labels : story.labels,
        startDate: startDate !== undefined ? (startDate ? new Date(startDate) : null) : story.startDate,
        dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : story.dueDate,
        closedAt,
        updatedAt: new Date()
      },
      include: {
        status: true,
        epic: { select: { id: true, title: true, epicKey: true } },
        assignee: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        }
      }
    });

    return NextResponse.json(updated);

  } catch (error: any) {
    console.error("Update user story error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, storyId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_MANAGE_PLANNING);
    if (!isAuthorized) return forbidden();

    const story = await prisma.userStory.findFirst({
      where: { id: storyId, projectId }
    });

    if (!story) return notFound("User Story not found.");

    // Check if tasks are linked to Story
    const linkedTasks = await prisma.task.count({
      where: { storyId }
    });

    if (linkedTasks > 0) {
      return badRequest("Cannot delete user story because it has linked Tasks. Delete tasks first.");
    }

    await prisma.userStory.delete({
      where: { id: storyId }
    });

    return NextResponse.json({ message: "User Story successfully deleted." });

  } catch (error: any) {
    console.error("Delete user story error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
