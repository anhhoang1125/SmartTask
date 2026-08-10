import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { authenticate } from "@/lib/auth-middleware";
import { prisma } from "@/lib/prisma";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const badRequest = (msg: string) => NextResponse.json({ error: msg }, { status: 400 });

export async function POST(request: Request) {
  const currentUser = await authenticate(request);
  if (!currentUser) return unauthorized();

  try {
    const body = await request.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return badRequest("Mật khẩu hiện tại và mật khẩu mới là bắt buộc.");
    }

    if (newPassword.length < 6) {
      return badRequest("Mật khẩu mới phải có ít nhất 6 ký tự.");
    }

    // Fetch user from DB with passwordHash
    const dbUser = await prisma.user.findUnique({
      where: { id: currentUser.id },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "Không tìm thấy người dùng." }, { status: 404 });
    }

    // Compare current password hash
    const isPasswordValid = await bcrypt.compare(currentPassword, dbUser.passwordHash);
    if (!isPasswordValid) {
      return badRequest("Mật khẩu hiện tại không chính xác.");
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // Update password in DB
    await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        passwordHash,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      message: "Thay đổi mật khẩu thành công.",
    });
  } catch (error: any) {
    console.error("Change password error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  }
}
