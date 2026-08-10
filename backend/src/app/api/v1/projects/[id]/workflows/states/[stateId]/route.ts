import { NextResponse } from "next/server";
import { authenticate, checkProjectPermission } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const forbidden = () => NextResponse.json({ error: "Forbidden - Insufficient permissions" }, { status: 403 });
const notFound = (msg: string) => NextResponse.json({ error: msg }, { status: 404 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

interface RouteParams {
  params: Promise<{ id: string; stateId: string }>;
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

// PUT /api/v1/projects/:id/workflows/states/:stateId
// Update workflow state name, color, category, position
export async function PUT(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, stateId } = await params;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId, deletedAt: null }
    });
    if (!project) return notFound("Project not found");

    // Only owner/admin can configure workflows
    const isAuthorized = project.ownerId === user.id || await checkProjectPermission(user.id, projectId, ["admin"]);
    if (!isAuthorized) return forbidden();

    const state = await prisma.workflowState.findFirst({
      where: { id: stateId, projectId }
    });
    if (!state) return notFound("Workflow state not found");

    const body = await request.json();
    const { name, category, color, position } = body;

    if (name !== undefined && !name.trim()) {
      return badRequest("Name cannot be empty.");
    }

    const cleanCategory = category
      ? category.toUpperCase()
      : name !== undefined && name.trim() !== state.name
      ? inferCategoryFromName(name)
      : state.category;
    if (category && !["TODO", "IN_PROGRESS", "DONE"].includes(cleanCategory)) {
      return badRequest("Category must be TODO, IN_PROGRESS, or DONE.");
    }

    if (position !== undefined && (!Number.isInteger(position) || position < 1)) {
      return badRequest("Position must be a positive integer.");
    }

    // Check if new name conflicts with another existing state (different id)
    if (name && name.trim() !== state.name) {
      const conflict = await prisma.workflowState.findFirst({
        where: {
          projectId,
          name: name.trim(),
          id: { not: stateId }
        }
      });
      if (conflict) {
        return badRequest(`Workflow state '${name.trim()}' already exists in this project.`);
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      let nextPosition = state.position;

      if (position !== undefined && position !== state.position) {
        const totalStates = await tx.workflowState.count({
          where: { projectId },
        });

        nextPosition = Math.max(1, Math.min(position, totalStates));

        if (nextPosition < state.position) {
          await tx.workflowState.updateMany({
            where: {
              projectId,
              id: { not: stateId },
              position: {
                gte: nextPosition,
                lt: state.position,
              },
            },
            data: {
              position: { increment: 1 },
            },
          });
        } else if (nextPosition > state.position) {
          await tx.workflowState.updateMany({
            where: {
              projectId,
              id: { not: stateId },
              position: {
                gt: state.position,
                lte: nextPosition,
              },
            },
            data: {
              position: { decrement: 1 },
            },
          });
        }
      }

      return tx.workflowState.update({
        where: { id: stateId },
        data: {
          name: name ? name.trim() : state.name,
          category: cleanCategory,
          color: color || state.color,
          position: nextPosition,
        },
      });
    });

    return NextResponse.json(updated);

  } catch (error: any) {
    console.error("Update workflow state error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE /api/v1/projects/:id/workflows/states/:stateId
// Delete a workflow state (cannot delete isInitial or isTerminal)
export async function DELETE(request: Request, { params }: RouteParams) {
  const user = await authenticate(request);
  if (!user) return unauthorized();

  const { id: projectId, stateId } = await params;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId, deletedAt: null }
    });
    if (!project) return notFound("Project not found");

    const isAuthorized = project.ownerId === user.id || await checkProjectPermission(user.id, projectId, ["admin"]);
    if (!isAuthorized) return forbidden();

    const state = await prisma.workflowState.findFirst({
      where: { id: stateId, projectId }
    });
    if (!state) return notFound("Workflow state not found");

    if (state.isInitial) {
      return badRequest("Cannot delete the initial workflow state. Change another state to be Initial first.");
    }
    if (state.isTerminal) {
      return badRequest("Cannot delete the terminal workflow state. Change another state to be Terminal first.");
    }

    // Check if any issues are using this state
    const epicCount = await prisma.epic.count({ where: { statusId: stateId } });
    const storyCount = await prisma.userStory.count({ where: { statusId: stateId } });
    const taskCount = await prisma.task.count({ where: { statusId: stateId } });

    if (epicCount + storyCount + taskCount > 0) {
      return badRequest(`Cannot delete: ${epicCount + storyCount + taskCount} issue(s) are currently in this state. Move them first.`);
    }

    await prisma.workflowState.delete({
      where: { id: stateId }
    });

    return NextResponse.json({ message: "Workflow state deleted successfully." });

  } catch (error: any) {
    console.error("Delete workflow state error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
