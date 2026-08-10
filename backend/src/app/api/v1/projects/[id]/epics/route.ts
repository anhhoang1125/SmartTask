import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_MANAGE_PLANNING } from "@/lib/roles";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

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

    const epics = await prisma.epic.findMany({
      where: { projectId },
      include: {
        status: true,
        assignee: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        },
        reporter: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(epics);
  } catch (error: any) {
    console.error("List epics error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_MANAGE_PLANNING);
    if (!isAuthorized) return forbidden();

    const body = await request.json();
    const { title, description, statusId, priority, progress, assigneeId, startDate, dueDate, closedAt, storyPoints, labels } = body;

    if (!title) {
      return badRequest("Title is required.");
    }

    // Get project to construct unique Epic Key
    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });

    if (!project) return notFound("Project not found");

    // Fetch initial workflow state
    const initialStatus = await prisma.workflowState.findFirst({
      where: { projectId, isInitial: true }
    });

    if (!initialStatus) {
      return badRequest("No initial workflow state configured for this project. Configure workflow states first.");
    }

    let selectedStatusId = initialStatus.id;
    if (statusId) {
      const selectedStatus = await prisma.workflowState.findFirst({
        where: { id: statusId, projectId }
      });
      if (!selectedStatus) return badRequest("Invalid statusId for this project.");
      selectedStatusId = selectedStatus.id;
    }

    // Count existing epics to generate next key index
    const epicCount = await prisma.epic.count({
      where: { projectId }
    });

    const nextIndex = epicCount + 1;
    const epicKey = `${project.key}-EPIC-${nextIndex}`;

    const epic = await prisma.epic.create({
      data: {
        projectId,
        title: title.trim(),
        description: description?.trim() || null,
        statusId: selectedStatusId,
        priority: priority || "normal",
        progress: progress !== undefined ? Number(progress) : 0,
        assigneeId: assigneeId || null,
        reporterId: user.id,
        startDate: startDate ? new Date(startDate) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        closedAt: closedAt ? new Date(closedAt) : null,
        storyPoints: storyPoints !== undefined ? Number(storyPoints) : null,
        labels: labels || [],
        epicKey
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

    return NextResponse.json(epic, { status: 201 });

  } catch (error: any) {
    console.error("Create epic error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
