import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_CREATE_BUG } from "@/lib/roles";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

const BUG_SEVERITIES = new Set(["blocker", "critical", "major", "minor"]);

interface RouteParams {
  params: Promise<{ id: string }>;
}

const bugInclude = {
  status: true,
  story: { select: { id: true, title: true, storyKey: true } },
  linkedTask: { select: { id: true, title: true, taskKey: true } },
  assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
  reporter: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
} as const;

export async function GET(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const isMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: user.id } },
    });
    if (!isMember) return forbidden();

    const bugs = await prisma.bug.findMany({
      where: { projectId },
      include: bugInclude,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(bugs);
  } catch (error: any) {
    console.error("List bugs error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, CAN_CREATE_BUG);
    if (!isAuthorized) return forbidden();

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
      closedAt,
      labels,
    } = body;

    if (!title?.trim()) {
      return badRequest("Vui lòng nhập tiêu đề Bug.");
    }

    const selectedSeverity = severity || "major";
    if (!BUG_SEVERITIES.has(selectedSeverity)) {
      return badRequest("Mức độ nghiêm trọng không hợp lệ.");
    }

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return notFound("Không tìm thấy dự án.");

    // Resolve storyId safely
    let targetStoryId = storyId && typeof storyId === "string" && storyId.trim() !== "" ? storyId.trim() : null;
    if (targetStoryId) {
      const story = await prisma.userStory.findFirst({ where: { id: targetStoryId, projectId } });
      if (!story) targetStoryId = null;
    }

    // Resolve linkedTaskId safely
    let targetLinkedTaskId = linkedTaskId && typeof linkedTaskId === "string" && linkedTaskId.trim() !== "" ? linkedTaskId.trim() : null;
    if (targetLinkedTaskId) {
      const linkedTask = await prisma.task.findFirst({
        where: { id: targetLinkedTaskId, projectId },
      });
      if (!linkedTask) targetLinkedTaskId = null;
    }

    // Resolve statusId safely
    let selectedStatusId = statusId && typeof statusId === "string" && statusId.trim() !== "" ? statusId.trim() : null;
    if (selectedStatusId) {
      const validStatus = await prisma.workflowState.findFirst({
        where: { id: selectedStatusId, projectId }
      });
      if (!validStatus) selectedStatusId = null;
    }

    if (!selectedStatusId) {
      const initialStatus = await prisma.workflowState.findFirst({
        where: { projectId, isInitial: true },
      });
      if (initialStatus) {
        selectedStatusId = initialStatus.id;
      } else {
        const firstStatus = await prisma.workflowState.findFirst({
          where: { projectId },
          orderBy: { position: "asc" }
        });
        if (!firstStatus) {
          return badRequest("Dự án chưa có Workflow State.");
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

    // Generate unique bugKey safely
    const existingBugs = await prisma.bug.findMany({
      where: { projectId },
      select: { bugKey: true }
    });

    let maxIndex = existingBugs.length;
    for (const b of existingBugs) {
      if (b.bugKey) {
        const parts = b.bugKey.split("-");
        const num = parseInt(parts[parts.length - 1], 10);
        if (!isNaN(num) && num > maxIndex) maxIndex = num;
      }
    }

    let nextIndex = maxIndex + 1;
    let bugKey = `${project.key}-BUG-${nextIndex}`;

    while (existingBugs.some(b => b.bugKey === bugKey)) {
      nextIndex++;
      bugKey = `${project.key}-BUG-${nextIndex}`;
    }

    const bug = await prisma.bug.create({
      data: {
        projectId,
        storyId: targetStoryId,
        linkedTaskId: targetLinkedTaskId,
        title: title.trim(),
        description: description?.trim() || null,
        statusId: selectedStatusId,
        priority: priority || "high",
        severity: selectedSeverity,
        assigneeId: validAssigneeId,
        reporterId: user.id,
        estimatedHours: estimatedHours !== undefined && estimatedHours !== null && !isNaN(Number(estimatedHours)) ? Number(estimatedHours) : null,
        loggedHours: loggedHours !== undefined && loggedHours !== null && !isNaN(Number(loggedHours)) ? Number(loggedHours) : 0,
        startDate: startDate ? new Date(startDate) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        closedAt: closedAt ? new Date(closedAt) : null,
        labels: Array.isArray(labels) ? labels : typeof labels === "string" ? labels.split(",").map(s => s.trim()).filter(Boolean) : [],
        bugKey,
      },
      include: bugInclude,
    });

    return NextResponse.json(bug, { status: 201 });
  } catch (error: any) {
    console.error("Create bug error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
