import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { readDb, withDbTransaction } from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";
import { publishRealtimeEvent } from "@/lib/server/realtime";
import { computeDurationLabel } from "@/lib/time-utils";

const slotSchema = z.object({
  id: z.string().optional(),
  hallId: z.string().nullable().optional().default(null),
  name: z.string().trim().min(2),
  startMinute: z.coerce.number().int().min(0).max(1439),
  endMinute: z.coerce.number().int().min(1).max(1440),
  priceMultiplier: z.coerce.number().min(0.05).max(5).optional().default(0.5),
  fixedPrice: z.coerce.number().min(0).nullable().optional().default(null),
  isActive: z.boolean().optional().default(true),
});

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const db = await readDb();
  return NextResponse.json({
    slots: [...db.hallTimeSlots].sort((a, b) => a.sortOrder - b.sortOrder),
  });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = slotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid session." },
        { status: 400 }
      );
    }
    if (parsed.data.endMinute <= parsed.data.startMinute) {
      return NextResponse.json(
        { error: "End time must be after start time." },
        { status: 400 }
      );
    }

    const slot = await withDbTransaction((db) => {
      const record = {
        id: `slot-${randomUUID()}`,
        hallId: parsed.data.hallId,
        name: parsed.data.name,
        durationLabel: computeDurationLabel(
          parsed.data.startMinute,
          parsed.data.endMinute
        ),
        startMinute: parsed.data.startMinute,
        endMinute: parsed.data.endMinute,
        priceMultiplier: parsed.data.priceMultiplier,
        fixedPrice: parsed.data.fixedPrice,
        isActive: parsed.data.isActive,
        sortOrder: db.hallTimeSlots.length + 1,
      };
      db.hallTimeSlots.push(record);
      return record;
    });

    publishRealtimeEvent({ type: "slot_changed" });
    publishRealtimeEvent({ type: "availability_changed" });
    return NextResponse.json({ slot }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to add session." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = slotSchema.partial().extend({ id: z.string().min(1) }).safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid slot update." }, { status: 400 });
    }

    const slot = await withDbTransaction((db) => {
      const target = db.hallTimeSlots.find((s) => s.id === parsed.data.id);
      if (!target) return null;
      if (parsed.data.name !== undefined) target.name = parsed.data.name;
      if (parsed.data.startMinute !== undefined) target.startMinute = parsed.data.startMinute;
      if (parsed.data.endMinute !== undefined) target.endMinute = parsed.data.endMinute;
      if (target.endMinute <= target.startMinute) {
        return "INVALID_RANGE" as const;
      }
      target.durationLabel = computeDurationLabel(target.startMinute, target.endMinute);
      if (parsed.data.priceMultiplier !== undefined)
        target.priceMultiplier = parsed.data.priceMultiplier;
      if (parsed.data.fixedPrice !== undefined)
        target.fixedPrice = parsed.data.fixedPrice;
      if (parsed.data.isActive !== undefined) target.isActive = parsed.data.isActive;
      return target;
    });

    if (slot === "INVALID_RANGE") {
      return NextResponse.json(
        { error: "End time must be after start time." },
        { status: 400 }
      );
    }
    if (!slot) {
      return NextResponse.json({ error: "Session not found." }, { status: 404 });
    }

    publishRealtimeEvent({ type: "slot_changed" });
    publishRealtimeEvent({ type: "availability_changed" });
    return NextResponse.json({ slot });
  } catch {
    return NextResponse.json({ error: "Failed to update session." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Session ID required." }, { status: 400 });
  }

  const removed = await withDbTransaction((db) => {
    const idx = db.hallTimeSlots.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    const [item] = db.hallTimeSlots.splice(idx, 1);
    return item;
  });
  if (!removed) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }

  publishRealtimeEvent({ type: "slot_changed" });
  publishRealtimeEvent({ type: "availability_changed" });
  return NextResponse.json({ ok: true });
}
