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

    const stories = await prisma.userStory.findMany({
      where: { projectId },
      include: {
        status: true,
        epic: { select: { id: true, title: true, epicKey: true } },
        assignee: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        },
        reporter: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(stories);
  } catch (error: any) {
    console.error("List user stories error:", error);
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
    const { title, description, acceptanceCriteria, epicId, statusId, priority, progress, assigneeId, storyPoints, labels, startDate, dueDate, closedAt } = body;

    if (!title || !epicId) {
      return badRequest("Title and EpicId are required fields.");
    }

    // Check project and epic
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return notFound("Project not found");

    const epic = await prisma.epic.findFirst({ where: { id: epicId, projectId } });
    if (!epic) return notFound("Epic not found inside this project.");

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

    // Count existing stories to generate next key index
    const storyCount = await prisma.userStory.count({
      where: { projectId }
    });

    const nextIndex = storyCount + 1;
    const storyKey = `${project.key}-US-${nextIndex}`;

    const story = await prisma.userStory.create({
      data: {
        projectId,
        epicId,
        title: title.trim(),
        description: description?.trim() || null,
        acceptanceCriteria: acceptanceCriteria?.trim() || null,
        statusId: selectedStatusId,
        priority: priority || "normal",
        progress: progress !== undefined ? Number(progress) : 0,
        assigneeId: assigneeId || null,
        reporterId: user.id,
        storyPoints: storyPoints !== undefined ? Number(storyPoints) : null,
        labels: labels || [],
        storyKey,
        startDate: startDate ? new Date(startDate) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        closedAt: closedAt ? new Date(closedAt) : null
      },
      include: {
        status: true,
        epic: { select: { id: true, title: true, epicKey: true } },
        assignee: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        },
        reporter: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        }
      }
    });

    return NextResponse.json(story, { status: 201 });

  } catch (error: any) {
    console.error("Create user story error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
