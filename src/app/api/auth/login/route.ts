import { NextResponse } from "next/server";
import { z } from "zod";
import { readDb } from "@/lib/server/db";
import { attachSessionCookie, verifyPassword } from "@/lib/server/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  portal: z.enum(["customer", "owner"]).optional().default("customer"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const db = await readDb();
    const profile = db.profiles.find((p) => p.email.toLowerCase() === email);

    if (!profile || !verifyPassword(parsed.data.password, profile.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const roleRecord =
      db.userRoles.find((r) => r.userId === profile.id && r.role === "owner" && r.verified) ||
      db.userRoles.find((r) => r.userId === profile.id);

    const role = roleRecord?.role ?? "customer";
    const verified = roleRecord?.verified ?? false;

    if (parsed.data.portal === "owner" && (role !== "owner" || !verified)) {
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

    const res = NextResponse.json({ user: safeUser });
    await attachSessionCookie(res, safeUser, request);
    return res;
  } catch {
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
