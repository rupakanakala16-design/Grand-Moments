import { scryptSync, randomBytes, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/edge-session";
import type { SafeUser } from "@/lib/types";

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function extractCookieFromRequest(request: Request): string | null {
  const cookieHeader = request.headers.get("cookie") || "";
  const match = cookieHeader
    .split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${SESSION_COOKIE_NAME}=`));
  if (!match) return null;
  return decodeURIComponent(match.slice(SESSION_COOKIE_NAME.length + 1));
}

export async function getSessionFromRequest(
  request: Request
): Promise<SessionPayload | null> {
  const token = extractCookieFromRequest(request);
  return verifySessionToken(token);
}

export async function getSessionServer(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function attachSessionCookie(
  response: NextResponse,
  user: SafeUser,
  request?: Request
): Promise<void> {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
    verified: user.verified,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const token = await signSessionToken(payload);
  const isHttps = request
    ? request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://")
    : process.env.NODE_ENV === "production" && !process.env.ALLOW_HTTP_COOKIES;
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie(
  response: NextResponse,
  request?: Request
): void {
  const isHttps = request
    ? request.headers.get("x-forwarded-proto") === "https" ||
      request.url.startsWith("https://")
    : false;
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
}

export function getAuthEnvStatus() {
  return {
    isProduction: process.env.NODE_ENV === "production",
    isVercel: process.env.VERCEL === "1",
    hasSessionSecret: Boolean(process.env.AUTH_SESSION_SECRET?.trim()),
    hasSupabaseUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
    hasSupabaseAnonKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()),
    hasSupabaseServiceKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
  };
}

export async function requireAuth(
  request: Request
): Promise<{ session: SessionPayload } | { error: NextResponse }> {
  const session = await getSessionFromRequest(request);
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }
  return { session };
}

export async function requireOwner(
  request: Request
): Promise<{ session: SessionPayload } | { error: NextResponse }> {
  const res = await requireAuth(request);
  if ("error" in res) return res;
  if (res.session.role !== "owner" || !res.session.verified) {
    return {
      error: NextResponse.json(
        { error: "Forbidden. Verified owner access required." },
        { status: 403 }
      ),
    };
  }
  return res;
}
