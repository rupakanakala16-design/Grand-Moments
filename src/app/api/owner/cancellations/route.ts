import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import {
  readDb,
  recalcBookingPaymentTotals,
  withDbTransaction,
} from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";
import { publishRealtimeEvent } from "@/lib/server/realtime";

const decisionSchema = z.object({
  id: z.string().min(1),
  decision: z.enum(["Approved", "Rejected"]),
  refundAmount: z.coerce.number().min(0).optional(),
  adminNote: z.string().optional().default(""),
});

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const db = await readDb();
  const bookingMap = new Map(db.hallBookings.map((b) => [b.id, b]));
  const hallMap = new Map(db.functionHalls.map((h) => [h.id, h.name]));
  const custMap = new Map(db.bookingCustomers.map((c) => [c.id, c]));

  const cancellations = db.bookingCancellations
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((c) => {
      const b = bookingMap.get(c.bookingId);
      const cust = b ? custMap.get(b.customerId) : undefined;
      return {
        ...c,
        bookingRef: b?.bookingRef ?? "",
        eventName: b?.eventName ?? "",
        eventDate: b?.eventDate ?? "",
        slotLabel: b?.slotLabel ?? "",
        hallName: b ? hallMap.get(b.hallId) ?? "" : "",
        customerName: cust?.fullName ?? "",
        customerPhone: cust?.phone ?? "",
        paidAmount: b?.paidAmount ?? 0,
        bookingStatus: b?.status ?? "",
      };
    });

  return NextResponse.json({
    cancellations,
    policy: db.ownerSettings.cancellationPolicy,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = decisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid decision." },
        { status: 400 }
      );
    }

    const result = await withDbTransaction((db) => {
      const cancellation = db.bookingCancellations.find(
        (c) => c.id === parsed.data.id
      );
      if (!cancellation) {
        return { status: 404, error: "Cancellation request not found." } as const;
      }
      if (cancellation.status !== "Requested") {
        return {
          status: 400,
          error: "This cancellation request has already been reviewed.",
        } as const;
      }

      const booking = db.hallBookings.find((b) => b.id === cancellation.bookingId);
      if (!booking) {
        return { status: 404, error: "Associated booking not found." } as const;
      }

      const now = new Date().toISOString();
      cancellation.status = parsed.data.decision;
      cancellation.adminNote = parsed.data.adminNote;
      cancellation.reviewedBy = auth.session.userId;
      cancellation.reviewedAt = now;

      if (parsed.data.decision === "Approved") {
        const finalRefund =
          parsed.data.refundAmount !== undefined
            ? Math.min(booking.paidAmount, Math.round(parsed.data.refundAmount))
            : cancellation.refundAmount;
        cancellation.refundAmount = finalRefund;

        const prevStatus = booking.status;
        booking.status = "Cancelled";
        booking.holdExpiresAt = null;

        if (finalRefund > 0) {
          db.bookingPayments.unshift({
            id: `pay-ref-${randomUUID()}`,
            bookingId: booking.id,
            customerId: booking.customerId,
            amount: finalRefund,
            paymentType: "Refund",
            method: "Bank Transfer",
            referenceNo: `REF-${booking.bookingRef}`,
            status: "Refunded",
            isDemo: true,
            recordedBy: auth.session.userId,
            notes: `Cancellation refund approved (${cancellation.policyTier}).`,
            paidAt: now,
            createdAt: now,
          });
        }

        recalcBookingPaymentTotals(db, booking);

        db.bookingStatusHistory.push({
          id: `hist-${randomUUID()}`,
          bookingId: booking.id,
          previousStatus: prevStatus,
          newStatus: "Cancelled",
          changedBy: auth.session.userId,
          changedByName: auth.session.fullName,
          note: `Cancellation approved — slot released back to live calendar. Refund: ₹${finalRefund.toLocaleString(
            "en-IN"
          )}.`,
          createdAt: now,
        });
      } else {
        db.bookingStatusHistory.push({
          id: `hist-${randomUUID()}`,
          bookingId: booking.id,
          previousStatus: booking.status,
          newStatus: booking.status,
          changedBy: auth.session.userId,
          changedByName: auth.session.fullName,
          note: `Cancellation request rejected. Booking remains ${booking.status}.`,
          createdAt: now,
        });
      }

      return { status: 200, cancellation, booking } as const;
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    publishRealtimeEvent({
      type: "cancellation_changed",
      hallId: result.booking.hallId,
      dateKey: result.booking.eventDate,
      bookingId: result.booking.id,
    });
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

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to process cancellation." },
      { status: 500 }
    );
  }
}
