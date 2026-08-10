import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_MANAGE_MEMBERS, ASSIGNABLE_ROLES } from "@/lib/roles";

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
    // Check if project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId, deletedAt: null }
    });
    if (!project) return notFound("Project not found");

    // Check membership
    const isMember = project.ownerId === user.id || await checkProjectPermission(user.id, projectId, ["admin", "member", "viewer"]);
    if (!isMember) return forbidden();

    const members = await prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true,
            phoneNumber: true
          }
        }
      },
      orderBy: {
        joinedAt: "asc"
      }
    });

    return NextResponse.json(members.map(m => ({
      userId: m.userId,
      role: m.role,
      joinedAt: m.joinedAt,
      user: m.user
    })));

  } catch (error: any) {
    console.error("List project members error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId, deletedAt: null }
    });
    if (!project) return notFound("Project not found");

    // Owner, Admin và PM đều có thể mời thành viên
    const isAuthorized = project.ownerId === user.id || await checkProjectPermission(user.id, projectId, CAN_MANAGE_MEMBERS);
    if (!isAuthorized) return forbidden();

    const body = await request.json();
    const { email, role } = body;

    if (!email || !role) {
      return badRequest("Email and role are required.");
    }

    const targetRole = role.toLowerCase();
    if (!(ASSIGNABLE_ROLES as readonly string[]).includes(targetRole)) {
      return badRequest(`Invalid role. Role must be one of: ${ASSIGNABLE_ROLES.join(', ')}.`);
    }

    // Find user by email
    const targetUser = await prisma.user.findUnique({
      where: { email: email.trim() }
    });

    if (!targetUser) {
      return notFound("User with this email address does not exist.");
    }

    // Check if already a member
    const existingMember = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId: targetUser.id
        }
      }
    });

    if (existingMember) {
      return badRequest("User is already a member of this project.");
    }

    const newMember = await prisma.projectMember.create({
      data: {
        projectId,
        userId: targetUser.id,
        role: targetRole,
        invitedBy: user.id
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true
          }
        }
      }
    });

    return NextResponse.json({
      userId: newMember.userId,
      role: newMember.role,
      joinedAt: newMember.joinedAt,
      user: newMember.user
    }, { status: 201 });

  } catch (error: any) {
    console.error("Add project member error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
