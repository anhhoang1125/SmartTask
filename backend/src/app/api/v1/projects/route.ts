import { NextResponse } from "next/server";
import { authenticate } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

// Helper helper to generate response helpers
const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

export async function GET(request: Request) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  try {
    const projects = await prisma.project.findMany({
      where: {
        deletedAt: null,
        OR: [
          { ownerId: user.id },
          { members: { some: { userId: user.id } } }
        ]
      },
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
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    // Format output to match template expectations
    const formatted = projects.map(p => {
      const userRole = p.ownerId === user.id ? "owner" : (p.members.find(m => m.userId === user.id)?.role || "member");
      return {
        id: p.id,
        key: p.key,
        name: p.name,
        description: p.description,
        status: p.status,
        startDate: p.startDate,
        targetDate: p.targetDate,
        role: userRole,
        memberCount: p.members.length,
        createdAt: p.createdAt
      };
    });

    return NextResponse.json(formatted);
  } catch (error: any) {
    console.error("List projects error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  try {
    const body = await request.json();
    const { name, key, description, startDate, targetDate } = body;

    if (!name || !key) {
      return badRequest("Name and Key are required fields.");
    }

    // Validate key
    const cleanKey = key.trim().toUpperCase();
    if (!/^[A-Z0-9]{2,10}$/.test(cleanKey)) {
      return badRequest("Project Key must be alphanumeric and between 2 to 10 characters long.");
    }

    // Check if key is already taken
    const existing = await prisma.project.findUnique({
      where: { key: cleanKey }
    });

    if (existing) {
      return badRequest(`Project Key '${cleanKey}' is already taken.`);
    }

    // Use transaction to create project, member, and default states
    const newProject = await prisma.$transaction(async (tx) => {
      const project = await tx.project.create({
        data: {
          key: cleanKey,
          name: name.trim(),
          description: description?.trim() || null,
          ownerId: user.id,
          startDate: startDate ? new Date(startDate) : null,
          targetDate: targetDate ? new Date(targetDate) : null,
          settings: {},
        }
      });

      // Create owner member
      await tx.projectMember.create({
        data: {
          projectId: project.id,
          userId: user.id,
          role: "owner"
        }
      });

      // Create default workflow states
      const defaultStates = [
        { name: "To Do", category: "TODO", color: "#737686", position: 1, isInitial: true, isTerminal: false },
        { name: "In Progress", category: "IN_PROGRESS", color: "#004ac6", position: 2, isInitial: false, isTerminal: false },
        { name: "In Review", category: "IN_PROGRESS", color: "#bc4800", position: 3, isInitial: false, isTerminal: false },
        { name: "Blocked", category: "TODO", color: "#ba1a1a", position: 4, isInitial: false, isTerminal: false },
        { name: "Done", category: "DONE", color: "#008f5d", position: 5, isInitial: false, isTerminal: true },
      ];

      for (const state of defaultStates) {
        await tx.workflowState.create({
          data: {
            projectId: project.id,
            name: state.name,
            category: state.category,
            color: state.color,
            position: state.position,
            isInitial: state.isInitial,
            isTerminal: state.isTerminal
          }
        });
      }

      return project;
    });

    return NextResponse.json({
      id: newProject.id,
      key: newProject.key,
      name: newProject.name,
      status: newProject.status,
      role: "owner"
    }, { status: 201 });

  } catch (error: any) {
    console.error("Create project error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
