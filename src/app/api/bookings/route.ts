import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import {
  enrichBookings,
  readDb,
  withDbTransaction,
} from "@/lib/server/db";
import { requireAuth } from "@/lib/server/auth";
import {
  checkIntervalConflict,
  computeSlotPrice,
  getActiveSlotsForHall,
} from "@/lib/server/availability-engine";
import { publishRealtimeEvent } from "@/lib/server/realtime";
import { formatRange, todayDateKey } from "@/lib/time-utils";

const createBookingSchema = z.object({
  hallId: z.string().min(1),
  slotId: z.string().min(1),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format"),
  eventName: z.string().trim().min(2, "Event name is required").max(120),
  eventType: z.string().trim().min(2).max(80),
  guestCount: z.coerce.number().int().min(10).max(10000),
  notes: z.string().max(1000).optional().default(""),
  mode: z.enum(["hold", "request"]).optional().default("hold"),
});

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if ("error" in auth) return auth.error;

  const db = await readDb();
  const mine = db.hallBookings
    .filter((b) =>
      auth.session.role === "owner" && auth.session.verified
        ? true
        : b.userId === auth.session.userId
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({
    bookings: enrichBookings(db, mine),
    cancellations: db.bookingCancellations.filter((c) =>
      auth.session.role === "owner" && auth.session.verified
        ? true
        : c.requestedBy === auth.session.userId
    ),
  });
}

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking payload." },
        { status: 400 }
      );
    }

    const { hallId, slotId, eventDate, eventName, eventType, guestCount, notes, mode } =
      parsed.data;

    if (eventDate < todayDateKey()) {
      return NextResponse.json(
        { error: "Cannot book a date in the past." },
        { status: 400 }
      );
    }

    const result = await withDbTransaction((db) => {
      const hall = db.functionHalls.find(
        (h) => (h.id === hallId || h.slug === hallId) && h.isActive
      );
      if (!hall) {
        return { status: 404, error: "Selected function hall is unavailable." } as const;
      }

      if (guestCount > hall.floatingCapacity) {
        return {
          status: 400,
          error: `Guest count (${guestCount}) exceeds ${hall.name}'s maximum floating capacity of ${hall.floatingCapacity}.`,
        } as const;
      }

      const slots = getActiveSlotsForHall(db, hall.id);
      const slot = slots.find((s) => s.id === slotId);
      if (!slot) {
        return { status: 404, error: "Selected booking session was not found." } as const;
      }

      // ATOMIC OVERLAP & BLOCKED-DATE CHECK
      const conflict = checkIntervalConflict(
        db,
        hall.id,
        eventDate,
        slot.startMinute,
        slot.endMinute
      );
      if (conflict.conflict) {
        return {
          status: 409,
          error: conflict.reason || "This time slot is no longer available.",
        } as const;
      }

      // Ensure booking_customers record exists for this user
      let customer = db.bookingCustomers.find((c) => c.userId === auth.session.userId);
      const now = new Date().toISOString();
      if (!customer) {
        customer = {
          id: `bcust-${randomUUID()}`,
          userId: auth.session.userId,
          fullName: auth.session.fullName,
          phone: auth.session.phone || "",
          email: auth.session.email,
          notes: "",
          createdAt: now,
          updatedAt: now,
        };
        db.bookingCustomers.push(customer);
      }

      const totalAmount = computeSlotPrice(hall.startingPrice, slot);
      const advanceAmount = Math.round(
        (totalAmount * db.ownerSettings.defaultAdvancePercentage) / 100
      );
      const bookingStatus =
        mode === "hold" ? "Temporarily Reserved" : "Pending";
      const holdExpiresAt =
        mode === "hold"
          ? new Date(
              Date.now() + db.ownerSettings.holdDurationMinutes * 60 * 1000
            ).toISOString()
          : null;

      const bookingRef = `GM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const record = {
        id: `bk-${randomUUID()}`,
        bookingRef,
        hallId: hall.id,
        customerId: customer.id,
        userId: auth.session.userId,
        slotId: slot.id,
        eventName,
        eventType,
        eventDate,
        startMinute: slot.startMinute,
        endMinute: slot.endMinute,
        slotLabel: `${slot.name} (${formatRange(slot.startMinute, slot.endMinute)})`,
        guestCount,
        status: bookingStatus as "Temporarily Reserved" | "Pending",
        holdExpiresAt,
        totalAmount,
        advanceAmount,
        paidAmount: 0,
        pendingAmount: totalAmount,
        paymentStatus: "Unpaid" as const,
        notes,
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
        note:
          mode === "hold"
            ? `Temporary hold placed for ${db.ownerSettings.holdDurationMinutes} minutes.`
            : "Booking request submitted by customer (unpaid until verified).",
        createdAt: now,
      });

      return {
        status: 201,
        booking: enrichBookings(db, [record])[0],
        hallId: hall.id,
        eventDate,
      } as const;
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    publishRealtimeEvent({
      type: "booking_changed",
      hallId: result.hallId,
      dateKey: result.eventDate,
      bookingId: result.booking.id,
    });
    publishRealtimeEvent({
      type: "availability_changed",
      hallId: result.hallId,
      dateKey: result.eventDate,
    });

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create booking right now." },
      { status: 500 }
    );
  }
}
