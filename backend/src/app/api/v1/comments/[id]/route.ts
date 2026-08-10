import { NextResponse } from "next/server";
import { authenticate } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () =>
  NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg = "Comment not found") => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id } = await params;

  try {
    const body = await request.json();
    const { content } = body;

    if (!content?.trim()) {
      return badRequest("Content cannot be empty.");
    }

    const comment = await prisma.comment.findUnique({
      where: { id },
    });

    if (!comment || comment.isDeleted) {
      return notFound();
    }

    // Only author or project owner/admin can edit comment
    if (comment.authorId !== user.id) {
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: comment.projectId, userId: user.id } },
      });
      if (!member || !["owner", "admin", "pm"].includes(member.role.toLowerCase())) {
        return forbidden();
      }
    }

    const updatedComment = await prisma.comment.update({
      where: { id },
      data: {
        content: content.trim(),
        isEdited: true,
        editedAt: new Date(),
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

    return NextResponse.json(updatedComment);
  } catch (error) {
    console.error("Update comment error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id } = await params;

  try {
    const comment = await prisma.comment.findUnique({
      where: { id },
    });

    if (!comment || comment.isDeleted) {
      return notFound();
    }

    // Only author or project owner/admin can delete comment
    if (comment.authorId !== user.id) {
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId: comment.projectId, userId: user.id } },
      });
      if (!member || !["owner", "admin", "pm"].includes(member.role.toLowerCase())) {
        return forbidden();
      }
    }

    const deletedComment = await prisma.comment.update({
      where: { id },
      data: {
        isDeleted: true,
      },
    });

    return NextResponse.json({ success: true, message: "Comment deleted successfully", id: deletedComment.id });
  } catch (error) {
    console.error("Delete comment error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
