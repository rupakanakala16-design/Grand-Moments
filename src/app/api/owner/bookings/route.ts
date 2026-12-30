import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { enrichBookings, readDb, withDbTransaction } from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";
import { checkIntervalConflict } from "@/lib/server/availability-engine";
import { publishRealtimeEvent } from "@/lib/server/realtime";
import { formatRange } from "@/lib/time-utils";

const ownerCreateBookingSchema = z.object({
  hallId: z.string().min(1),
  customerName: z.string().trim().min(2),
  customerPhone: z.string().trim().min(8),
  customerEmail: z.string().trim().email(),
  eventName: z.string().trim().min(2),
  eventType: z.string().trim().min(2),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startMinute: z.coerce.number().int().min(0).max(1439),
  endMinute: z.coerce.number().int().min(1).max(1440),
  slotLabel: z.string().optional(),
  guestCount: z.coerce.number().int().min(1),
  totalAmount: z.coerce.number().min(0),
  advanceAmount: z.coerce.number().min(0).optional().default(0),
  status: z.enum(["Pending", "Confirmed"]).optional().default("Confirmed"),
  notes: z.string().optional().default(""),
});

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const hallId = searchParams.get("hallId");
  const status = searchParams.get("status");
  const query = (searchParams.get("q") || "").trim().toLowerCase();

  const db = await readDb();
  let list = enrichBookings(db, db.hallBookings);

  if (hallId && hallId !== "all") {
    list = list.filter((b) => b.hallId === hallId);
  }
  if (status && status !== "all") {
    list = list.filter((b) => b.status === status);
  }
  if (query) {
    list = list.filter(
      (b) =>
        b.customerName.toLowerCase().includes(query) ||
        b.eventName.toLowerCase().includes(query) ||
        b.bookingRef.toLowerCase().includes(query) ||
        b.customerPhone.toLowerCase().includes(query)
    );
  }

  list.sort((a, b) => b.eventDate.localeCompare(a.eventDate));

  return NextResponse.json({
    bookings: list,
    enquiries: db.bookingEnquiries,
  });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = ownerCreateBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.endMinute <= d.startMinute) {
      return NextResponse.json(
        { error: "End time must be after start time." },
        { status: 400 }
      );
    }

    const result = await withDbTransaction((db) => {
      const hall = db.functionHalls.find((h) => h.id === d.hallId);
      if (!hall) {
        return { status: 404, error: "Hall not found." } as const;
      }

      const conflict = checkIntervalConflict(
        db,
        hall.id,
        d.eventDate,
        d.startMinute,
        d.endMinute
      );
      if (conflict.conflict) {
        return {
          status: 409,
          error: conflict.reason || "Time slot conflict detected.",
        } as const;
      }

      const now = new Date().toISOString();
      let customer = db.bookingCustomers.find(
        (c) => c.email.toLowerCase() === d.customerEmail.toLowerCase()
      );
      if (!customer) {
        customer = {
          id: `bcust-${randomUUID()}`,
          userId: null,
          fullName: d.customerName,
          phone: d.customerPhone,
          email: d.customerEmail,
          notes: "Created by owner desk",
          createdAt: now,
          updatedAt: now,
        };
        db.bookingCustomers.push(customer);
      }

      const record = {
        id: `bk-${randomUUID()}`,
        bookingRef: `GM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        hallId: hall.id,
        customerId: customer.id,
        userId: customer.userId ?? auth.session.userId,
        slotId: null,
        eventName: d.eventName,
        eventType: d.eventType,
        eventDate: d.eventDate,
        startMinute: d.startMinute,
        endMinute: d.endMinute,
        slotLabel: d.slotLabel || formatRange(d.startMinute, d.endMinute),
        guestCount: d.guestCount,
        status: d.status,
        holdExpiresAt: null,
        totalAmount: d.totalAmount,
        advanceAmount: d.advanceAmount,
        paidAmount: 0,
        pendingAmount: d.totalAmount,
        paymentStatus: "Unpaid" as const,
        notes: d.notes,
        createdAt: now,
        updatedAt: now,
      };
      db.hallBookings.unshift(record);
      db.bookingStatusHistory.push({
        id: `hist-${randomUUID()}`,
        bookingId: record.id,
        previousStatus: null,
        newStatus: record.status,
        changedBy: auth.session.userId,
        changedByName: auth.session.fullName,
        note: "Booking entered manually by owner.",
        createdAt: now,
      });

      return { status: 201, booking: enrichBookings(db, [record])[0] } as const;
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    publishRealtimeEvent({
      type: "booking_changed",
      hallId: result.booking.hallId,
      dateKey: result.booking.eventDate,
      bookingId: result.booking.id,
    });
    publishRealtimeEvent({
      type: "availability_changed",
      hallId: result.booking.hallId,
      dateKey: result.booking.eventDate,
    });

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create booking." }, { status: 500 });
  }
}
