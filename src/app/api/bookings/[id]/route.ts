import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import {
  calculateRefundPolicy,
  enrichBookings,
  readDb,
  withDbTransaction,
} from "@/lib/server/db";
import { requireAuth } from "@/lib/server/auth";
import { publishRealtimeEvent } from "@/lib/server/realtime";

const customerActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("submit_request") }),
  z.object({ action: z.literal("release_hold") }),
  z.object({
    action: z.literal("request_cancellation"),
    reason: z.string().trim().min(5, "Please provide a brief cancellation reason."),
  }),
]);

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const db = await readDb();
  const booking = db.hallBookings.find((b) => b.id === id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const isOwner = auth.session.role === "owner" && auth.session.verified;
  if (!isOwner && booking.userId !== auth.session.userId) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const payments = db.bookingPayments.filter((p) => p.bookingId === booking.id);
  const cancellations = db.bookingCancellations.filter(
    (c) => c.bookingId === booking.id
  );

  return NextResponse.json({
    booking: enrichBookings(db, [booking])[0],
    payments,
    cancellations,
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(request);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = customerActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid action." },
        { status: 400 }
      );
    }

    const result = await withDbTransaction((db) => {
      const booking = db.hallBookings.find((b) => b.id === id);
      if (!booking) {
        return { status: 404, error: "Booking not found." } as const;
      }

      const isOwner = auth.session.role === "owner" && auth.session.verified;
      if (!isOwner && booking.userId !== auth.session.userId) {
        return { status: 403, error: "Forbidden." } as const;
      }

      const now = new Date().toISOString();

      if (parsed.data.action === "submit_request") {
        if (booking.status !== "Temporarily Reserved") {
          return {
            status: 400,
            error: "Only temporarily reserved holds can be submitted for approval.",
          } as const;
        }
        booking.status = "Pending";
        booking.holdExpiresAt = null;
        booking.updatedAt = now;
        db.bookingStatusHistory.push({
          id: `hist-${randomUUID()}`,
          bookingId: booking.id,
          previousStatus: "Temporarily Reserved",
          newStatus: "Pending",
          changedBy: auth.session.userId,
          changedByName: auth.session.fullName,
          note: "Customer submitted reservation request for owner approval (payment remains Unpaid until verified).",
          createdAt: now,
        });
        return { status: 200, booking: enrichBookings(db, [booking])[0], kind: "booking_changed" as const };
      }

      if (parsed.data.action === "release_hold") {
        if (booking.status !== "Temporarily Reserved" && booking.status !== "Pending") {
          return {
            status: 400,
            error: "Confirmed bookings require a cancellation request.",
          } as const;
        }
        const prev = booking.status;
        booking.status = "Cancelled";
        booking.holdExpiresAt = null;
        booking.updatedAt = now;
        db.bookingStatusHistory.push({
          id: `hist-${randomUUID()}`,
          bookingId: booking.id,
          previousStatus: prev,
          newStatus: "Cancelled",
          changedBy: auth.session.userId,
          changedByName: auth.session.fullName,
          note: "Customer cancelled pending request / released temporary hold. Slot reopened.",
          createdAt: now,
        });
        return { status: 200, booking: enrichBookings(db, [booking])[0], kind: "availability_changed" as const };
      }

      // request_cancellation
      if (booking.status === "Cancelled" || booking.status === "Rejected") {
        return { status: 400, error: "This booking is already cancelled or rejected." } as const;
      }

      const existingReq = db.bookingCancellations.find(
        (c) => c.bookingId === booking.id && c.status === "Requested"
      );
      if (existingReq) {
        return {
          status: 409,
          error: "A cancellation request is already pending owner review.",
        } as const;
      }

      const policy = calculateRefundPolicy(db, booking.eventDate, booking.paidAmount);
      const cancellation = {
        id: `can-${randomUUID()}`,
        bookingId: booking.id,
        requestedBy: auth.session.userId,
        reason: parsed.data.reason,
        policyTier: policy.policyTier,
        refundPercentage: policy.refundPercentage,
        refundAmount: policy.refundAmount,
        status: "Requested" as const,
        adminNote: "",
        reviewedBy: null,
        reviewedAt: null,
        createdAt: now,
      };
      db.bookingCancellations.unshift(cancellation);

      db.bookingStatusHistory.push({
        id: `hist-${randomUUID()}`,
        bookingId: booking.id,
        previousStatus: booking.status,
        newStatus: booking.status,
        changedBy: auth.session.userId,
        changedByName: auth.session.fullName,
        note: `Cancellation requested (slot remains held until owner confirms): ${parsed.data.reason}`,
        createdAt: now,
      });

      return {
        status: 200,
        booking: enrichBookings(db, [booking])[0],
        cancellation,
        kind: "cancellation_changed" as const,
      };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    publishRealtimeEvent({
      type: result.kind,
      hallId: result.booking.hallId,
      dateKey: result.booking.eventDate,
      bookingId: result.booking.id,
    });
    if (result.kind === "availability_changed") {
      publishRealtimeEvent({
        type: "booking_changed",
        hallId: result.booking.hallId,
        dateKey: result.booking.eventDate,
        bookingId: result.booking.id,
      });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Unable to update booking." }, { status: 500 });
  }
}
