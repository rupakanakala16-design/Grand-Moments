import { NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/server/auth";

export async function GET(request: Request) {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({
    user: {
      id: session.userId,
      email: session.email,
      fullName: session.fullName,
      phone: session.phone,
      role: session.role,
      verified: session.verified,
    },
  });
}
