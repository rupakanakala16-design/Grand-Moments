import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import {
  enrichBookings,
  recalcBookingPaymentTotals,
  withDbTransaction,
} from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";
import { checkIntervalConflict } from "@/lib/server/availability-engine";
import { publishRealtimeEvent } from "@/lib/server/realtime";
import { formatRange } from "@/lib/time-utils";

const updateSchema = z.object({
  status: z
    .enum([
      "Pending",
      "Temporarily Reserved",
      "Confirmed",
      "Rejected",
      "Cancelled",
      "Completed",
    ])
    .optional(),
  eventName: z.string().trim().min(2).optional(),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startMinute: z.coerce.number().int().min(0).max(1439).optional(),
  endMinute: z.coerce.number().int().min(1).max(1440).optional(),
  guestCount: z.coerce.number().int().min(1).optional(),
  totalAmount: z.coerce.number().min(0).optional(),
  notes: z.string().optional(),
  auditNote: z.string().optional().default(""),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update fields." },
        { status: 400 }
      );
    }

    const result = await withDbTransaction((db) => {
      const booking = db.hallBookings.find((b) => b.id === id);
      if (!booking) {
        return { status: 404, error: "Booking not found." } as const;
      }

      const nextDate = parsed.data.eventDate ?? booking.eventDate;
      const nextStart = parsed.data.startMinute ?? booking.startMinute;
      const nextEnd = parsed.data.endMinute ?? booking.endMinute;
      const nextStatus = parsed.data.status ?? booking.status;

      if (nextEnd <= nextStart) {
        return { status: 400, error: "End time must be after start time." } as const;
      }

      // Revalidate availability before confirming or moving a booking!
      if (
        nextStatus === "Confirmed" ||
        parsed.data.eventDate ||
        parsed.data.startMinute !== undefined ||
        parsed.data.endMinute !== undefined
      ) {
        const conflict = checkIntervalConflict(
          db,
          booking.hallId,
          nextDate,
          nextStart,
          nextEnd,
          booking.id
        );
        if (conflict.conflict && (nextStatus === "Confirmed" || nextStatus === "Pending")) {
          return {
            status: 409,
            error: conflict.reason || "Cannot confirm due to an overlapping booking.",
          } as const;
        }
      }

      const previousStatus = booking.status;
      booking.eventName = parsed.data.eventName ?? booking.eventName;
      booking.eventDate = nextDate;
      booking.startMinute = nextStart;
      booking.endMinute = nextEnd;
      if (parsed.data.startMinute !== undefined || parsed.data.endMinute !== undefined) {
        booking.slotLabel = formatRange(nextStart, nextEnd);
      }
      booking.guestCount = parsed.data.guestCount ?? booking.guestCount;
      booking.totalAmount = parsed.data.totalAmount ?? booking.totalAmount;
      booking.notes = parsed.data.notes ?? booking.notes;
      booking.status = nextStatus;
      if (nextStatus !== "Temporarily Reserved") {
        booking.holdExpiresAt = null;
      }

      recalcBookingPaymentTotals(db, booking);

      db.bookingStatusHistory.push({
        id: `hist-${randomUUID()}`,
        bookingId: booking.id,
        previousStatus,
        newStatus: booking.status,
        changedBy: auth.session.userId,
        changedByName: auth.session.fullName,
        note:
          parsed.data.auditNote ||
          `Owner updated booking status from ${previousStatus} to ${booking.status}.`,
        createdAt: new Date().toISOString(),
      });

      return { status: 200, booking: enrichBookings(db, [booking])[0] } as const;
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

    return NextResponse.json({ booking: result.booking });
  } catch {
    return NextResponse.json({ error: "Failed to update booking." }, { status: 500 });
  }
}
