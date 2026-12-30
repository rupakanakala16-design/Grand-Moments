import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { withDbTransaction } from "@/lib/server/db";
import { attachSessionCookie, hashPassword } from "@/lib/server/auth";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  phone: z.string().trim().min(10, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration data." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const result = await withDbTransaction((db) => {
      if (db.profiles.some((p) => p.email.toLowerCase() === email)) {
        return { error: "An account with this email already exists." } as const;
      }

      const now = new Date().toISOString();
      const userId = `usr-${randomUUID()}`;
      const profile = {
        id: userId,
        email,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        passwordHash: hashPassword(parsed.data.password),
        createdAt: now,
        updatedAt: now,
      };
      db.profiles.push(profile);

      // Self-registration ALWAYS grants customer role only (never owner!)
      db.userRoles.push({
        id: `role-${randomUUID()}`,
        userId,
        role: "customer",
        verified: true,
        createdAt: now,
      });

      db.bookingCustomers.push({
        id: `bcust-${randomUUID()}`,
        userId,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email,
        notes: "",
        createdAt: now,
        updatedAt: now,
      });

      return {
        user: {
          id: userId,
          email,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          role: "customer" as const,
          verified: true,
        },
      } as const;
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    const res = NextResponse.json({ user: result.user }, { status: 201 });
    await attachSessionCookie(res, result.user, request);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to complete registration right now." },
      { status: 500 }
    );
  }
}
