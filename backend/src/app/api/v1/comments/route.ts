import { NextResponse } from "next/server";
import { authenticate } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

export async function GET(request: Request) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { searchParams } = new URL(request.url);
  const entityType = searchParams.get("entityType") || searchParams.get("entity_type");
  const entityId = searchParams.get("entityId") || searchParams.get("entity_id");
  const projectId = searchParams.get("projectId") || searchParams.get("project_id");

  try {
    const where: any = { isDeleted: false };
    if (entityType) where.entityType = entityType;
    if (entityId) where.entityId = entityId;
    if (projectId) where.projectId = projectId;

    const comments = await prisma.comment.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(comments);
  } catch (error) {
    console.error("List comments error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  try {
    const body = await request.json();
    const { entityType, entityId, projectId, content, parentId } = body;

    if (!entityType || !entityId || !projectId || !content?.trim()) {
      return badRequest("entityType, entityId, projectId, and content are required.");
    }

    // Check project membership
    const isMember = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: user.id } },
    });
    if (!isMember) return forbidden();

    // Verify parent comment if provided
    if (parentId) {
      const parentComment = await prisma.comment.findFirst({
        where: { id: parentId, isDeleted: false },
      });
      if (!parentComment) {
        return badRequest("Parent comment not found.");
      }
    }

    const comment = await prisma.comment.create({
      data: {
        entityType,
        entityId,
        projectId,
        authorId: user.id,
        parentId: parentId || null,
        content: content.trim(),
      },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Optionally create activity log
    try {
      await prisma.activityLog.create({
        data: {
          actorId: user.id,
          entityType,
          entityId,
          projectId,
          action: "commented",
          newValue: { commentId: comment.id, content: comment.content },
        },
      });
    } catch (e) {
      console.warn("Failed to create activity log for comment:", e);
    }

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error("Create comment error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
