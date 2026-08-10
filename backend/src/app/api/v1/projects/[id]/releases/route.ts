import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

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

    const releases = await prisma.release.findMany({
      where: { projectId },
      include: {
        tasks: { select: issueStatusSelect },
        bugs: { select: issueStatusSelect },
        stories: { select: issueStatusSelect },
        epics: { select: issueStatusSelect },
      },
      orderBy: { createdAt: "desc" },
    });

    // Compute progress and counts for each release
    const releasesWithStats = releases.map((rel) => {
      const allIssues = [
        ...rel.tasks,
        ...rel.bugs,
        ...rel.stories,
        ...rel.epics,
      ];

      const totalIssues = allIssues.length;
      let completedIssues = 0;

      allIssues.forEach((issue) => {
        if (issue.status?.isTerminal || issue.status?.category === "DONE") {
          completedIssues++;
        }
      });

      const progress = totalIssues > 0 ? Math.round((completedIssues / totalIssues) * 100) : 0;

      // Clean up relations from response to keep payload lean
      const { tasks, bugs, stories, epics, ...cleanRelease } = rel;

      return {
        ...cleanRelease,
        totalIssues,
        completedIssues,
        progress,
        taskCount: rel.tasks.length,
        bugCount: rel.bugs.length,
        storyCount: rel.stories.length,
        epicCount: rel.epics.length,
      };
    });

    return NextResponse.json(releasesWithStats);
  } catch (error: any) {
    console.error("List releases error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, [
      "owner",
      "admin",
      "member",
    ]);
    if (!isAuthorized) return forbidden();

    const body = await request.json();
    const { name, version, description, status, startDate, releaseDate } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return badRequest("Tên phiên bản (Release Name) là bắt buộc");
    }

    const release = await prisma.release.create({
      data: {
        projectId,
        name: name.trim(),
        version: version ? String(version).trim() : null,
        description: description ? String(description).trim() : null,
        status: status && ["unreleased", "released", "archived"].includes(status) ? status : "unreleased",
        startDate: startDate ? new Date(startDate) : null,
        releaseDate: releaseDate ? new Date(releaseDate) : null,
      },
    });

    return NextResponse.json(release, { status: 201 });
  } catch (error: any) {
    console.error("Create release error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
