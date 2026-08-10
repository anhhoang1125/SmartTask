import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string }>;
}

const inferCategoryFromName = (name: string) => {
  const normalized = name.trim().toLowerCase();

  if (
    /(done|complete|completed|closed|resolved|finish|finished|deploy|deployed|release|released|qa passed|approved)/.test(
      normalized
    )
  ) {
    return "DONE";
  }

  if (
    /(todo|to do|backlog|open|new|pending|queued|queue|blocked|hold|on hold)/.test(
      normalized
    )
  ) {
    return "TODO";
  }

  return "IN_PROGRESS";
};

export async function GET(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId } = await params;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId, deletedAt: null }
    });
    if (!project) return notFound("Project not found");

    // Check membership
    const isMember = project.ownerId === user.id || await checkProjectPermission(user.id, projectId, ["admin", "member", "viewer"]);
    if (!isMember) return forbidden();

    const states = await prisma.workflowState.findMany({
      where: { projectId },
      orderBy: { position: "asc" }
    });

    return NextResponse.json(states);

  } catch (error: any) {
    console.error("List workflow states error:", error);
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

    // Only owner/admin can configure workflows
    const isAuthorized = project.ownerId === user.id || await checkProjectPermission(user.id, projectId, ["admin"]);
    if (!isAuthorized) return forbidden();

    const body = await request.json();
    const { name, category, color, position, isInitial, isTerminal } = body;

    if (!name) {
      return badRequest("Name is a required field.");
    }

    const cleanCategory = (category ? category.toUpperCase() : inferCategoryFromName(name));
    if (!["TODO", "IN_PROGRESS", "DONE"].includes(cleanCategory)) {
      return badRequest("Category must be TODO, IN_PROGRESS, or DONE.");
    }

    // Check if name already exists in project
    const existing = await prisma.workflowState.findUnique({
      where: {
        projectId_name: {
          projectId,
          name: name.trim()
        }
      }
    });

    if (existing) {
      return badRequest(`Workflow state '${name.trim()}' already exists in this project.`);
    }

    // Determine position if not provided
    let targetPosition = position;
    if (targetPosition === undefined) {
      const maxState = await prisma.workflowState.findFirst({
        where: { projectId },
        orderBy: { position: "desc" }
      });
      targetPosition = maxState ? maxState.position + 1 : 1;
    }

    // If setting as isInitial, unset other isInitial states in this project
    if (isInitial) {
      await prisma.workflowState.updateMany({
        where: { projectId, isInitial: true },
        data: { isInitial: false }
      });
    }

    const state = await prisma.workflowState.create({
      data: {
        projectId,
        name: name.trim(),
        category: cleanCategory,
        color: color || "#737686",
        position: targetPosition,
        isInitial: isInitial || false,
        isTerminal: isTerminal || false
      }
    });

    return NextResponse.json(state, { status: 201 });

  } catch (error: any) {
    console.error("Create workflow state error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
