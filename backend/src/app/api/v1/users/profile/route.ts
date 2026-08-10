import { NextResponse } from "next/server";
import { authenticate } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

export async function GET(request: Request) {
  const currentUser = await authenticate(request);
  if (!currentUser) return unauthorized();

  try {
    const user = await prisma.user.findUnique({
      where: { id: currentUser.id },
      select: {
        id: true,
        email: true,
        phoneNumber: true,
        fullName: true,
        avatarUrl: true,
        timezone: true,
        isActive: true,
        isVerified: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error: any) {
    console.error("Get profile error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const currentUser = await authenticate(request);
  if (!currentUser) return unauthorized();

  try {
    const body = await request.json();
    const { fullName, phoneNumber, email, avatarUrl, timezone } = body;

    // Validate inputs
    if (!fullName?.trim()) {
      return badRequest("Họ và tên không được để trống.");
    }
    if (!email?.trim()) {
      return badRequest("Email không được để trống.");
    }

    // Check unique phoneNumber if changed
    if (phoneNumber && phoneNumber.trim() !== currentUser.phoneNumber) {
      const existingUser = await prisma.user.findUnique({
        where: { phoneNumber: phoneNumber.trim() },
      });
      if (existingUser) {
        return badRequest("Số điện thoại đã được sử dụng.");
      }
    }

    // Check unique email if email changed
    if (email.trim() !== currentUser.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email: email.trim() },
      });
      if (existingUser) {
        return badRequest("Địa chỉ email đã được sử dụng.");
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        fullName: fullName.trim(),
        phoneNumber: phoneNumber ? phoneNumber.trim() : null,
        email: email.trim(),
        avatarUrl: avatarUrl ? avatarUrl.trim() : null,
        timezone: timezone ? timezone.trim() : "UTC",
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        phoneNumber: true,
        fullName: true,
        avatarUrl: true,
        timezone: true,
        isActive: true,
        isVerified: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      message: "Cập nhật thông tin thành công.",
      user: updatedUser,
    });
  } catch (error: any) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}
