import { NextResponse } from "next/server";
import { authenticate } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

async function syncLoggedHours(taskId?: string | null, bugId?: string | null) {
  if (taskId) {
    const aggregate = await prisma.timeLog.aggregate({
      where: { taskId },
      _sum: { hours: true },
    });
    const total = aggregate._sum.hours || 0;
    await prisma.task.update({
      where: { id: taskId },
      data: { loggedHours: total },
    });
  }

  if (bugId) {
    const aggregate = await prisma.timeLog.aggregate({
      where: { bugId },
      _sum: { hours: true },
    });
    const total = aggregate._sum.hours || 0;
    await prisma.bug.update({
      where: { id: bugId },
      data: { loggedHours: total },
    });
  }
}

export async function GET(request: Request) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId") || searchParams.get("project_id");
  const taskId = searchParams.get("taskId") || searchParams.get("task_id");
  const bugId = searchParams.get("bugId") || searchParams.get("bug_id");
  const startDate = searchParams.get("startDate") || searchParams.get("start_date");
  const endDate = searchParams.get("endDate") || searchParams.get("end_date");

  try {
    const where: any = {};
    if (projectId) where.projectId = projectId;
    if (taskId) where.taskId = taskId;
    if (bugId) where.bugId = bugId;

    if (startDate || endDate) {
      where.loggedDate = {};
      if (startDate) where.loggedDate.gte = new Date(startDate);
      if (endDate) where.loggedDate.lte = new Date(endDate);
    }

    const timeLogs = await prisma.timeLog.findMany({
      where,
      include: {
        user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        task: { select: { id: true, title: true, taskKey: true } },
        bug: { select: { id: true, title: true, bugKey: true } },
      },
      orderBy: { loggedDate: "desc" },
    });

    return NextResponse.json(timeLogs);
  } catch (error) {
    console.error("List time logs error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  try {
    const body = await request.json();
    const { projectId, taskId, bugId, hours, loggedDate, description } = body;

    if (!projectId) {
      return badRequest("projectId is required.");
    }
    if (!taskId && !bugId) {
      return badRequest("Either taskId or bugId must be provided.");
    }

    const parsedHours = Number(hours);
    if (isNaN(parsedHours) || parsedHours <= 0 || parsedHours > 24) {
      return badRequest("Hours must be greater than 0 and less than or equal to 24.");
    }

    const isMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: user.id } },
    });
    if (!isMember) return forbidden();

    if (taskId) {
      const task = await prisma.task.findFirst({ where: { id: taskId, projectId } });
      if (!task) return badRequest("Invalid taskId for this project.");
    }

    if (bugId) {
      const bug = await prisma.bug.findFirst({ where: { id: bugId, projectId } });
      if (!bug) return badRequest("Invalid bugId for this project.");
    }

    const timeLog = await prisma.timeLog.create({
      data: {
        userId: user.id,
        projectId,
        taskId: taskId || null,
        bugId: bugId || null,
        hours: parsedHours,
        loggedDate: loggedDate ? new Date(loggedDate) : new Date(),
        description: description?.trim() || null,
      },
      include: {
        user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        task: { select: { id: true, title: true, taskKey: true } },
        bug: { select: { id: true, title: true, bugKey: true } },
      },
    });

    // Auto-update loggedHours on task/bug
    await syncLoggedHours(taskId, bugId);

    return NextResponse.json(timeLog, { status: 201 });
  } catch (error) {
    console.error("Create time log error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
