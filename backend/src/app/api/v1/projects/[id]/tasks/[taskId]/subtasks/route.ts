import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; taskId: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, taskId } = await params;

  try {
    const isMember = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId: user.id
        }
      }
    });

    if (!isMember) return forbidden();

    const subtasks = await prisma.subtask.findMany({
      where: { taskId, projectId },
      include: {
        status: true,
        assignee: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        },
        reporter: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        }
      },
      orderBy: { position: "asc" }
    });

    return NextResponse.json(subtasks);
  } catch (error: any) {
    console.error("List subtasks error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, taskId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, ["owner", "admin", "member"]);
    if (!isAuthorized) return forbidden();

    const body = await request.json();
    const { title, description, statusId, priority, progress, assigneeId, estimatedHours, loggedHours, dueDate, closedAt } = body;

    if (!title) {
      return badRequest("Title is required.");
    }

    // Check project and task
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return notFound("Project not found");

    const task = await prisma.task.findFirst({ where: { id: taskId, projectId } });
    if (!task) return notFound("Parent Task not found inside this project.");

    // Fetch initial workflow state
    const initialStatus = await prisma.workflowState.findFirst({
      where: { projectId, isInitial: true }
    });

    if (!initialStatus) {
      return badRequest("No initial workflow state configured. Configure workflow states first.");
    }

    let selectedStatusId = initialStatus.id;
    if (statusId) {
      const selectedStatus = await prisma.workflowState.findFirst({
        where: { id: statusId, projectId }
      });
      if (!selectedStatus) return badRequest("Invalid statusId for this project.");
      selectedStatusId = selectedStatus.id;
    }

    // Count existing subtasks to generate next key index and position
    const subtaskCount = await prisma.subtask.count({
      where: { taskId }
    });

    const nextIndex = subtaskCount + 1;
    const subtaskKey = `${project.key}-SUBTASK-${nextIndex}`;

    const subtask = await prisma.subtask.create({
      data: {
        projectId,
        taskId,
        title: title.trim(),
        description: description?.trim() || null,
        statusId: selectedStatusId,
        priority: priority || "normal",
        progress: progress !== undefined ? Number(progress) : 0,
        assigneeId: assigneeId || null,
        reporterId: user.id,
        estimatedHours: estimatedHours !== undefined ? Number(estimatedHours) : null,
        loggedHours: loggedHours !== undefined ? Number(loggedHours) : 0,
        dueDate: dueDate ? new Date(dueDate) : null,
        closedAt: closedAt ? new Date(closedAt) : null,
        subtaskKey,
        position: nextIndex
      },
      include: {
        status: true,
        assignee: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        },
        reporter: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        }
      }
    });

    return NextResponse.json(subtask, { status: 201 });

  } catch (error: any) {
    console.error("Create subtask error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
