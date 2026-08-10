import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_CREATE_TASK } from "@/lib/roles";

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

    const tasks = await prisma.task.findMany({
      where: { projectId },
      include: {
        status: true,
        story: { select: { id: true, title: true, storyKey: true } },
        assignee: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        },
        reporter: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        },
        subtasks: {
          include: {
            status: true,
            assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(tasks);
  } catch (error: any) {
    console.error("List tasks error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_CREATE_TASK);
    if (!isAuthorized) return forbidden();

    const body = await request.json();
    const { title, description, storyId, statusId, priority, progress, type, assigneeId, estimatedHours, loggedHours, startDate, dueDate, closedAt, labels } = body;

    if (!title || !title.trim()) {
      return badRequest("Vui lòng nhập tiêu đề Task.");
    }

    // Check project exists
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return notFound("Không tìm thấy dự án.");

    // Resolve target storyId safely
    let targetStoryId = storyId && typeof storyId === "string" && storyId.trim() !== "" ? storyId.trim() : null;

    if (targetStoryId) {
      const story = await prisma.userStory.findFirst({ where: { id: targetStoryId, projectId } });
      if (!story) {
        targetStoryId = null;
      }
    }

    if (!targetStoryId) {
      const defaultStory = await prisma.userStory.findFirst({
        where: { projectId },
        orderBy: { createdAt: "asc" }
      });
      if (defaultStory) {
        targetStoryId = defaultStory.id;
      } else {
        return badRequest("Dự án chưa có User Story nào. Vui lòng tạo User Story trước khi tạo Task.");
      }
    }

    // Resolve workflow status state
    let selectedStatusId = statusId && typeof statusId === "string" && statusId.trim() !== "" ? statusId.trim() : null;
    if (selectedStatusId) {
      const validStatus = await prisma.workflowState.findFirst({
        where: { id: selectedStatusId, projectId }
      });
      if (!validStatus) selectedStatusId = null;
    }

    if (!selectedStatusId) {
      const initialStatus = await prisma.workflowState.findFirst({
        where: { projectId, isInitial: true }
      });

      if (initialStatus) {
        selectedStatusId = initialStatus.id;
      } else {
        const firstStatus = await prisma.workflowState.findFirst({
          where: { projectId },
          orderBy: { position: "asc" }
        });
        if (!firstStatus) {
          return badRequest("Dự án chưa có Workflow State. Vui lòng cấu hình quy trình làm việc.");
        }
        selectedStatusId = firstStatus.id;
      }
    }

    // Resolve assigneeId safely
    let validAssigneeId = assigneeId && typeof assigneeId === "string" && assigneeId.trim() !== "" ? assigneeId.trim() : null;
    if (validAssigneeId) {
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId: validAssigneeId } }
      });
      if (!member) validAssigneeId = null;
    }

    // Generate unique taskKey safely
    const existingKeys = await prisma.task.findMany({
      where: { projectId },
      select: { taskKey: true }
    });

    const taskTypePrefix = type === "bug" ? "BUG" : "TASK";
    let maxIndex = existingKeys.length;
    for (const k of existingKeys) {
      if (k.taskKey) {
        const parts = k.taskKey.split("-");
        const num = parseInt(parts[parts.length - 1], 10);
        if (!isNaN(num) && num > maxIndex) maxIndex = num;
      }
    }

    let nextIndex = maxIndex + 1;
    let taskKey = `${project.key}-${taskTypePrefix}-${nextIndex}`;

    while (existingKeys.some(k => k.taskKey === taskKey)) {
      nextIndex++;
      taskKey = `${project.key}-${taskTypePrefix}-${nextIndex}`;
    }

    const task = await prisma.task.create({
      data: {
        projectId,
        storyId: targetStoryId,
        title: title.trim(),
        description: description?.trim() || null,
        statusId: selectedStatusId,
        priority: priority || "normal",
        progress: progress !== undefined && !isNaN(Number(progress)) ? Number(progress) : 0,
        type: type || "task",
        assigneeId: validAssigneeId,
        reporterId: user.id,
        estimatedHours: estimatedHours !== undefined && estimatedHours !== null && !isNaN(Number(estimatedHours)) ? Number(estimatedHours) : null,
        loggedHours: loggedHours !== undefined && loggedHours !== null && !isNaN(Number(loggedHours)) ? Number(loggedHours) : 0,
        remainingHours: estimatedHours !== undefined && estimatedHours !== null && !isNaN(Number(estimatedHours)) ? Number(estimatedHours) : null,
        startDate: startDate ? new Date(startDate) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        closedAt: closedAt ? new Date(closedAt) : null,
        labels: Array.isArray(labels) ? labels : typeof labels === "string" ? labels.split(",").map(s => s.trim()).filter(Boolean) : [],
        taskKey
      },
      include: {
        status: true,
        story: { select: { id: true, title: true, storyKey: true } },
        assignee: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        },
        reporter: {
          select: { id: true, fullName: true, email: true, avatarUrl: true }
        }
      }
    });

    return NextResponse.json(task, { status: 201 });

  } catch (error: any) {
    console.error("Create task error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
