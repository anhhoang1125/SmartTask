import { NextRequest } from "next/server";
import { verifyAccessToken } from "./jwt";
import { prisma } from "./prisma";

export interface AuthenticatedUser {
  id: string;
  email: string;
  phoneNumber: string | null;
  fullName: string;
  avatarUrl: string | null;
  timezone: string;
  isActive: boolean;
}

/**
 * Verifies the JWT token from the Authorization header and returns the User.
 */
export async function authenticate(request: Request | NextRequest): Promise<AuthenticatedUser | null> {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }

    const token = authHeader.split(" ")[1];
    const payload = verifyAccessToken(token);
    if (!payload) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        phoneNumber: true,
        fullName: true,
        avatarUrl: true,
        timezone: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      return null;
    }

    return user;
  } catch (error) {
    console.error("Authentication middleware error:", error);
    return null;
  }
}

/**
 * Checks if a user has permission inside a specific project.
 * Roles: 'owner', 'admin', 'member', 'viewer'
 */
export async function checkProjectPermission(
  userId: string,
  projectId: string,
  allowedRoles: string[]
): Promise<boolean> {
  try {
    const member = await prisma.projectMember.findFirst({
      where: {
        projectId,
        userId,
      },
    });

    if (!member) {
      return false;
    }

    return allowedRoles.includes(member.role);
  } catch (error) {
    console.error("Project permission check error:", error);
    return false;
  }
}
