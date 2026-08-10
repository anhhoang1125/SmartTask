import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";
import { CAN_MANAGE_PROJECT } from "@/lib/roles";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = () => NextResponse.json({ error: "Project not found" }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId, deletedAt: null },
      include: {
        owner: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatarUrl: true
          }
        },
        members: {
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
        },
        states: {
          orderBy: {
            position: "asc"
          }
        }
      }
    });

    if (!project) return notFound();

    // Check membership
    const isMember = project.ownerId === user.id || project.members.some(m => m.userId === user.id);
    if (!isMember) return forbidden();

    const userRole = project.ownerId === user.id ? "owner" : (project.members.find(m => m.userId === user.id)?.role || "member");

    return NextResponse.json({
      id: project.id,
      key: project.key,
      name: project.name,
      description: project.description,
      status: project.status,
      startDate: project.startDate,
      targetDate: project.targetDate,
      role: userRole,
      owner: project.owner,
      members: project.members.map(m => ({
        id: m.user.id,
        fullName: m.user.fullName,
        email: m.user.email,
        avatarUrl: m.user.avatarUrl,
        role: m.role,
        joinedAt: m.joinedAt
      })),
      states: project.states
    });

  } catch (error: any) {
    console.error("Get project details error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId, deletedAt: null }
    });

    if (!project) return notFound();

    // Chỉ owner và admin mới được cập nhật cài đặt dự án
    const isAuthorized = project.ownerId === user.id || await checkProjectPermission(user.id, projectId, CAN_MANAGE_PROJECT);
    if (!isAuthorized) return forbidden();

    const body = await request.json();
    const { name, description, status, startDate, targetDate } = body;

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: {
        name: name !== undefined ? name.trim() : project.name,
        description: description !== undefined ? description?.trim() : project.description,
        status: status !== undefined ? status : project.status,
        startDate: startDate !== undefined ? (startDate ? new Date(startDate) : null) : project.startDate,
        targetDate: targetDate !== undefined ? (targetDate ? new Date(targetDate) : null) : project.targetDate,
        updatedAt: new Date()
      }
    });

    return NextResponse.json({
      id: updated.id,
      key: updated.key,
      name: updated.name,
      description: updated.description,
      status: updated.status,
      startDate: updated.startDate,
      targetDate: updated.targetDate
    });

  } catch (error: any) {
    console.error("Update project error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId, deletedAt: null }
    });

    if (!project) return notFound();

    // Only owner can delete (archive) the project
    if (project.ownerId !== user.id) return forbidden();

    await prisma.project.update({
      where: { id: projectId },
      data: {
        status: "archived"
      }
    });

    return NextResponse.json({ message: "Project successfully archived" });

  } catch (error: any) {
    console.error("Archive project error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
