import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/edge-session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  // Protect Owner Portal (except /owner/login)
  if (pathname.startsWith("/owner") && pathname !== "/owner/login") {
    if (!session) {
      const loginUrl = new URL("/owner/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "owner" || !session.verified) {
      const loginUrl = new URL("/owner/login", request.url);
      loginUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect Customer Portal routes
  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/my-bookings") ||
    pathname.startsWith("/my-payments")
  ) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/owner/:path*",
    "/dashboard/:path*",
    "/my-bookings/:path*",
    "/my-payments/:path*",
  ],
};
