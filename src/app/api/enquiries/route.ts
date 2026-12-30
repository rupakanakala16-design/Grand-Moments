import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { withDbTransaction } from "@/lib/server/db";
import { publishRealtimeEvent } from "@/lib/server/realtime";

const enquirySchema = z.object({
  customerName: z.string().trim().min(2),
  phone: z.string().trim().min(10),
  email: z.string().trim().email(),
  eventType: z.string().trim().min(2),
  hallSlug: z.string().trim().min(1),
  eventDate: z.string().trim().min(8),
  guestCount: z.coerce.number().int().min(1).max(10000),
  requirements: z.string().optional().default(""),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid enquiry fields." },
        { status: 400 }
      );
    }

    const enquiry = await withDbTransaction((db) => {
      const hall = db.functionHalls.find((h) => h.slug === parsed.data.hallSlug);
      const ref = `ENQ-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      const record = {
        id: `enq-${randomUUID()}`,
        enquiryRef: ref,
        customerName: parsed.data.customerName,
        phone: parsed.data.phone,
        email: parsed.data.email,
        eventType: parsed.data.eventType,
        hallId: hall?.id ?? null,
        hallSlug: parsed.data.hallSlug,
        eventDate: parsed.data.eventDate,
        guestCount: parsed.data.guestCount,
        requirements: parsed.data.requirements,
        status: "New" as const,
        createdAt: new Date().toISOString(),
      };
      db.bookingEnquiries.unshift(record);
      return record;
    });

    publishRealtimeEvent({
      type: "enquiry_changed",
      hallId: enquiry.hallId ?? undefined,
      dateKey: enquiry.eventDate,
    });

    return NextResponse.json({ enquiry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save enquiry." }, { status: 500 });
  }
}
