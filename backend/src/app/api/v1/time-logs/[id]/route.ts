import { NextResponse } from "next/server";
import { authenticate } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string }>;
}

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

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: timeLogId } = await params;

  try {
    const existing = await prisma.timeLog.findUnique({ where: { id: timeLogId } });
    if (!existing) return notFound("Time log not found.");

    if (existing.userId !== user.id) {
      // Check if user is project owner or admin
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: existing.projectId, userId: user.id } },
      });
      if (!member || (member.role !== "owner" && member.role !== "admin")) {
        return forbidden();
      }
    }

    const body = await request.json();
    const { hours, description, loggedDate } = body;

    let parsedHours = existing.hours;
    if (hours !== undefined) {
      parsedHours = Number(hours) as any;
      if (isNaN(Number(parsedHours)) || Number(parsedHours) <= 0 || Number(parsedHours) > 24) {
        return badRequest("Hours must be greater than 0 and <= 24.");
      }
    }

    const updated = await prisma.timeLog.update({
      where: { id: timeLogId },
      data: {
        hours: parsedHours,
        description: description !== undefined ? description?.trim() || null : existing.description,
        loggedDate: loggedDate ? new Date(loggedDate) : existing.loggedDate,
        updatedAt: new Date(),
      },
      include: {
        user: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        task: { select: { id: true, title: true, taskKey: true } },
        bug: { select: { id: true, title: true, bugKey: true } },
      },
    });

    await syncLoggedHours(existing.taskId, existing.bugId);

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update time log error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: timeLogId } = await params;

  try {
    const existing = await prisma.timeLog.findUnique({ where: { id: timeLogId } });
    if (!existing) return notFound("Time log not found.");

    if (existing.userId !== user.id) {
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: existing.projectId, userId: user.id } },
      });
      if (!member || (member.role !== "owner" && member.role !== "admin")) {
        return forbidden();
      }
    }

    await prisma.timeLog.delete({ where: { id: timeLogId } });

    await syncLoggedHours(existing.taskId, existing.bugId);

    return NextResponse.json({ message: "Time log deleted successfully." });
  } catch (error) {
    console.error("Delete time log error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
