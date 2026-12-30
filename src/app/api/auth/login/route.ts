import { NextResponse } from "next/server";
import { z } from "zod";
import { readDb, StorageUnavailableError } from "@/lib/server/db";
import {
  attachSessionCookie,
  getAuthEnvStatus,
  verifyPassword,
} from "@/lib/server/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  portal: z.enum(["customer", "owner"]).optional().default("customer"),
});

export async function POST(request: Request) {
  const envStatus = getAuthEnvStatus();

  if (envStatus.isProduction && !envStatus.hasSessionSecret) {
    console.warn("[auth/login] missing_env: AUTH_SESSION_SECRET is not set.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const portal = parsed.data.portal;

  let db;
  try {
    db = await readDb();
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      console.error("[auth/login]", {
        category:
          err.code === "STORAGE_READONLY" ? "storage_readonly" : "database_error",
        portal,
        isVercel: envStatus.isVercel,
        hasSupabaseUrl: envStatus.hasSupabaseUrl,
        hasSupabaseAnonKey: envStatus.hasSupabaseAnonKey,
        hasSupabaseServiceKey: envStatus.hasSupabaseServiceKey,
        hasSessionSecret: envStatus.hasSessionSecret,
        message: err.message,
      });
    } else {
      console.error("[auth/login]", {
        category: "database_error",
        portal,
        isVercel: envStatus.isVercel,
        code: (err as { code?: string } | null)?.code ?? "UNKNOWN",
      });
    }
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }

  const profile = db.profiles.find((p) => p.email.toLowerCase() === email);
  if (!profile) {
    console.warn("[auth/login]", {
      category: "missing_account",
      portal,
      emailDomain: email.split("@")[1] ?? "unknown",
    });
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  if (!verifyPassword(parsed.data.password, profile.passwordHash)) {
    console.warn("[auth/login]", {
      category: "invalid_password",
      portal,
      userId: profile.id,
    });
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  const roleRecord =
    db.userRoles.find(
      (r) => r.userId === profile.id && r.role === "owner" && r.verified
    ) || db.userRoles.find((r) => r.userId === profile.id);

  const role = roleRecord?.role ?? "customer";
  const verified = roleRecord?.verified ?? false;

  if (portal === "owner" && (role !== "owner" || !verified)) {
    console.warn("[auth/login]", {
      category: "unauthorized_role",
      portal,
      userId: profile.id,
      role,
      verified,
    });
    return NextResponse.json(
      {
        error:
          "This account does not have verified owner permissions. Please use the Customer Portal login.",
      },
      { status: 403 }
    );
  }

  const safeUser = {
    id: profile.id,
    email: profile.email,
    fullName: profile.fullName,
    phone: profile.phone,
    role,
    verified,
  };

  try {
    const res = NextResponse.json({ user: safeUser });
    await attachSessionCookie(res, safeUser, request);
    return res;
  } catch (err) {
    console.error("[auth/login]", {
      category: "session_error",
      portal,
      userId: profile.id,
      hasSessionSecret: envStatus.hasSessionSecret,
      errorName: err instanceof Error ? err.name : "UnknownError",
    });
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
