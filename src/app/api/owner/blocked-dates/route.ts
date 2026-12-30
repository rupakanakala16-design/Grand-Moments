import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { readDb, withDbTransaction } from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";
import { publishRealtimeEvent } from "@/lib/server/realtime";

const blockSchema = z.object({
  hallId: z.string().min(1),
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().trim().min(2),
  blockType: z.enum(["Holiday", "Maintenance", "Owner Reserved"]),
});

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const db = await readDb();
  return NextResponse.json({
    blockedDates: db.blockedDates.map((bl) => ({
      ...bl,
      hallName: db.functionHalls.find((h) => h.id === bl.hallId)?.name ?? "",
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = blockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid block date payload." },
        { status: 400 }
      );
    }

    const result = await withDbTransaction((db) => {
      const existing = db.blockedDates.find(
        (b) => b.hallId === parsed.data.hallId && b.dateKey === parsed.data.dateKey
      );
      if (existing) {
        existing.reason = parsed.data.reason;
        existing.blockType = parsed.data.blockType;
        return existing;
      }
      const record = {
        id: `blk-${randomUUID()}`,
        hallId: parsed.data.hallId,
        dateKey: parsed.data.dateKey,
        reason: parsed.data.reason,
        blockType: parsed.data.blockType,
        createdBy: auth.session.userId,
        createdAt: new Date().toISOString(),
      };
      db.blockedDates.push(record);
      return record;
    });

    publishRealtimeEvent({
      type: "blocked_date_changed",
      hallId: result.hallId,
      dateKey: result.dateKey,
    });
    publishRealtimeEvent({
      type: "availability_changed",
      hallId: result.hallId,
      dateKey: result.dateKey,
    });

    return NextResponse.json({ blockedDate: result }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to block date." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Block ID required." }, { status: 400 });
  }

  const removed = await withDbTransaction((db) => {
    const idx = db.blockedDates.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    const [item] = db.blockedDates.splice(idx, 1);
    return item;
  });

  if (!removed) {
    return NextResponse.json({ error: "Blocked date not found." }, { status: 404 });
  }

  publishRealtimeEvent({
    type: "blocked_date_changed",
    hallId: removed.hallId,
    dateKey: removed.dateKey,
  });
  publishRealtimeEvent({
    type: "availability_changed",
    hallId: removed.hallId,
    dateKey: removed.dateKey,
  });

  return NextResponse.json({ ok: true });
}
