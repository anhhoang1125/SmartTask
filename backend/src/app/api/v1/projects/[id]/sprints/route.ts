import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_MANAGE_PLANNING } from "@/lib/roles";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string }>;
}

const issueStatusSelect = {
  id: true,
  statusId: true,
  status: { select: { isTerminal: true, category: true } },
};

export async function GET(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const isMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: user.id } },
    });
    if (!isMember) return forbidden();

    const sprints = await prisma.sprint.findMany({
      where: { projectId },
      include: {
        tasks: { select: issueStatusSelect },
        bugs: { select: issueStatusSelect },
        stories: { select: { ...issueStatusSelect, storyPoints: true } },
        epics: { select: issueStatusSelect },
      },
      orderBy: { createdAt: "desc" },
    });

    const sprintsWithStats = sprints.map((sprint) => {
      const allIssues = [
        ...sprint.tasks,
        ...sprint.bugs,
        ...sprint.stories,
        ...sprint.epics,
      ];

      const totalIssues = allIssues.length;
      let completedIssues = 0;

      allIssues.forEach((issue) => {
        if (issue.status?.isTerminal || issue.status?.category === "DONE") {
          completedIssues++;
        }
      });

      const totalStoryPoints = sprint.stories.reduce(
        (sum, s) => sum + (s.storyPoints || 0),
        0
      );

      const progress = totalIssues > 0 ? Math.round((completedIssues / totalIssues) * 100) : 0;

      const { tasks, bugs, stories, epics, ...cleanSprint } = sprint;

      return {
        ...cleanSprint,
        totalIssues,
        completedIssues,
        progress,
        totalStoryPoints,
        taskCount: sprint.tasks.length,
        bugCount: sprint.bugs.length,
        storyCount: sprint.stories.length,
        epicCount: sprint.epics.length,
      };
    });

    return NextResponse.json(sprintsWithStats);
  } catch (error: any) {
    console.error("List sprints error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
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
    const { name, goal, startDate, endDate, status } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return badRequest("Tên Sprint là bắt buộc");
    }

    const sprint = await prisma.sprint.create({
      data: {
        projectId,
        name: name.trim(),
        goal: goal ? String(goal).trim() : null,
        status: status && ["future", "active", "completed"].includes(status) ? status : "future",
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      },
    });

    return NextResponse.json(sprint, { status: 201 });
  } catch (error: any) {
    console.error("Create sprint error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
