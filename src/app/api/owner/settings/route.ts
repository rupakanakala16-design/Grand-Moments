import { NextResponse } from "next/server";
import { z } from "zod";
import { readDb, withDbTransaction } from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";
import { publishRealtimeEvent } from "@/lib/server/realtime";

const settingsSchema = z.object({
  businessName: z.string().trim().min(2).optional(),
  holdDurationMinutes: z.coerce.number().int().min(5).max(120).optional(),
  defaultAdvancePercentage: z.coerce.number().min(0).max(100).optional(),
  taxRatePercent: z.coerce.number().min(0).max(50).optional(),
  contactPhone: z.string().trim().min(5).optional(),
  contactEmail: z.string().trim().email().optional(),
  address: z.string().trim().min(5).optional(),
  cancellationPolicy: z
    .array(
      z.object({
        daysBefore: z.coerce.number().int().min(0),
        refundPercent: z.coerce.number().min(0).max(100),
        label: z.string().trim().min(2),
      })
    )
    .optional(),
});

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const db = await readDb();
  return NextResponse.json({ settings: db.ownerSettings });
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings." },
        { status: 400 }
      );
    }

    const settings = await withDbTransaction((db) => {
      Object.assign(db.ownerSettings, parsed.data, {
        updatedAt: new Date().toISOString(),
      });
      return db.ownerSettings;
    });

    publishRealtimeEvent({ type: "settings_changed" });
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
