import { NextResponse } from "next/server";

export async function POST() {
  // In stateless JWT, the client handles logout by clearing the tokens.
  // Optionally, you can implement token blacklisting here with Redis.
  return NextResponse.json({
    message: "Logged out successfully",
  });
}
