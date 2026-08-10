import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; releaseId: string }>;
}

const issueInclude = {
  status: true,
  assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
} as const;

export async function GET(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, releaseId } = await params;

  try {
    const isMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: user.id } },
    });
    if (!isMember) return forbidden();

    const release = await prisma.release.findFirst({
      where: { id: releaseId, projectId },
      include: {
        tasks: { include: issueInclude },
        bugs: { include: issueInclude },
        stories: { include: issueInclude },
        epics: { include: issueInclude },
      },
    });

    if (!release) return notFound("Release không tồn tại");

    const allIssues = [
      ...release.tasks.map((t) => ({ ...t, issueCategory: "task" })),
      ...release.bugs.map((b) => ({ ...b, issueCategory: "bug" })),
      ...release.stories.map((s) => ({ ...s, issueCategory: "story" })),
      ...release.epics.map((e) => ({ ...e, issueCategory: "epic" })),
    ];

    const totalIssues = allIssues.length;
    let completedIssues = 0;

    allIssues.forEach((issue) => {
      if (issue.status?.isTerminal || issue.status?.category === "DONE") {
        completedIssues++;
      }
    });

    const progress = totalIssues > 0 ? Math.round((completedIssues / totalIssues) * 100) : 0;

    return NextResponse.json({
      ...release,
      issues: allIssues,
      totalIssues,
      completedIssues,
      progress,
    });
  } catch (error: any) {
    console.error("Get release detail error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, releaseId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, [
      "owner",
      "admin",
      "member",
    ]);
    if (!isAuthorized) return forbidden();

    const existing = await prisma.release.findFirst({
      where: { id: releaseId, projectId },
    });
    if (!existing) return notFound("Release không tồn tại");

    const body = await request.json();
    const { name, version, description, status, startDate, releaseDate } = body;

    const updated = await prisma.release.update({
      where: { id: releaseId },
      data: {
        name: name !== undefined ? String(name).trim() : existing.name,
        version: version !== undefined ? (version ? String(version).trim() : null) : existing.version,
        description: description !== undefined ? (description ? String(description).trim() : null) : existing.description,
        status: status && ["unreleased", "released", "archived"].includes(status) ? status : existing.status,
        startDate: startDate !== undefined ? (startDate ? new Date(startDate) : null) : existing.startDate,
        releaseDate: releaseDate !== undefined ? (releaseDate ? new Date(releaseDate) : null) : existing.releaseDate,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("Update release error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, releaseId } = await params;

  try {
    const isAuthorized = await checkProjectPermission(user.id, projectId, [
      "owner",
      "admin",
    ]);
    if (!isAuthorized) return forbidden();

    const existing = await prisma.release.findFirst({
      where: { id: releaseId, projectId },
    });
    if (!existing) return notFound("Release không tồn tại");

    await prisma.release.delete({
      where: { id: releaseId },
    });

    return NextResponse.json({ message: "Đã xóa release thành công" });
  } catch (error: any) {
    console.error("Delete release error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
