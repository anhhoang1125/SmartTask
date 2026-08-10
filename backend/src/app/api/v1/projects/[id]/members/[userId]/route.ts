import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_MANAGE_MEMBERS, ASSIGNABLE_ROLES } from "@/lib/roles";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; userId: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, userId: targetUserId } = await params;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId, deletedAt: null }
    });
    if (!project) return notFound("Project not found");

    // Owner, Admin, PM đều có thể thay đổi role thành viên
    const isAuthorized = project.ownerId === user.id || await checkProjectPermission(user.id, projectId, CAN_MANAGE_MEMBERS);
    if (!isAuthorized) return forbidden();

    // Check if target member exists
    const targetMember = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId: targetUserId
        }
      }
    });

    if (!targetMember) {
      return notFound("Member not found in this project.");
    }

    // Cannot change the role of the project owner
    if (project.ownerId === targetUserId || targetMember.role === "owner") {
      return badRequest("Cannot modify the role of the project owner.");
    }

    const body = await request.json();
    const { role } = body;

    if (!role) {
      return badRequest("Role is required.");
    }

    const targetRole = role.toLowerCase();
    if (!(ASSIGNABLE_ROLES as readonly string[]).includes(targetRole)) {
      return badRequest(`Invalid role. Role must be one of: ${ASSIGNABLE_ROLES.join(', ')}.`);
    }

    const updated = await prisma.projectMember.update({
      where: {
        projectId_userId: {
          projectId,
          userId: targetUserId
        }
      },
      data: {
        role: targetRole
      }
    });

    return NextResponse.json({
      userId: updated.userId,
      role: updated.role
    });

  } catch (error: any) {
    console.error("Update member role error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, userId: targetUserId } = await params;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId, deletedAt: null }
    });
    if (!project) return notFound("Project not found");

    // Authorized if user is owner/admin/pm, or the member leaving themselves
    const isSelf = user.id === targetUserId;
    const isOwnerOrAdmin = project.ownerId === user.id || await checkProjectPermission(user.id, projectId, CAN_MANAGE_MEMBERS);
    
    if (!isSelf && !isOwnerOrAdmin) return forbidden();

    // Check if target member exists
    const targetMember = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId: targetUserId
        }
      }
    });

    if (!targetMember) {
      return notFound("Member not found in this project.");
    }

    // Owner cannot leave or be deleted from the project
    if (project.ownerId === targetUserId || targetMember.role === "owner") {
      return badRequest("Project owner cannot be removed. Transfer ownership first.");
    }

    await prisma.projectMember.delete({
      where: {
        projectId_userId: {
          projectId,
          userId: targetUserId
        }
      }
    });

    return NextResponse.json({ message: "Member successfully removed from project" });

  } catch (error: any) {
    console.error("Remove project member error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
