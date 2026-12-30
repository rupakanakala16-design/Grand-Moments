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

const paymentSchema = z.object({
  bookingId: z.string().min(1),
  amount: z.coerce.number().positive("Payment amount must be greater than zero."),
  paymentType: z.enum(["Advance", "Balance", "Refund"]),
  method: z.enum(["Cash", "UPI", "Bank Transfer", "Online Gateway"]),
  referenceNo: z.string().trim().min(2, "Payment reference is required."),
  paidAt: z.string().optional(),
  notes: z.string().optional().default(""),
  isDemo: z.boolean().optional().default(false),
});

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const db = await readDb();
  const bookingMap = new Map(db.hallBookings.map((b) => [b.id, b]));
  const custMap = new Map(db.bookingCustomers.map((c) => [c.id, c]));
  const hallMap = new Map(db.functionHalls.map((h) => [h.id, h.name]));

  const payments = db.bookingPayments
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt))
    .map((p) => {
      const b = bookingMap.get(p.bookingId);
      const c = custMap.get(p.customerId);
      return {
        ...p,
        bookingRef: b?.bookingRef ?? "",
        eventName: b?.eventName ?? "",
        hallName: b ? hallMap.get(b.hallId) ?? "" : "",
        customerName: c?.fullName ?? "",
        bookingTotal: b?.totalAmount ?? 0,
        bookingPending: b?.pendingAmount ?? 0,
      };
    });

  const activeBookings = db.hallBookings.filter(
    (b) => b.status !== "Cancelled" && b.status !== "Rejected"
  );
  const totalCollected = payments
    .filter((p) => p.status === "Verified" && p.paymentType !== "Refund")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalRefunded = payments
    .filter((p) => p.status === "Refunded" || p.paymentType === "Refund")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = activeBookings.reduce(
    (sum, b) => sum + b.pendingAmount,
    0
  );

  return NextResponse.json({
    payments,
    bookings: db.hallBookings.map((b) => ({
      id: b.id,
      bookingRef: b.bookingRef,
      eventName: b.eventName,
      customerName: custMap.get(b.customerId)?.fullName ?? "",
      hallName: hallMap.get(b.hallId) ?? "",
      totalAmount: b.totalAmount,
      advanceAmount: b.advanceAmount,
      paidAmount: b.paidAmount,
      pendingAmount: b.pendingAmount,
      paymentStatus: b.paymentStatus,
      status: b.status,
    })),
    summary: {
      totalCollected,
      totalRefunded,
      totalOutstanding,
      netRevenue: Math.max(0, totalCollected - totalRefunded),
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const parsed = paymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment data." },
        { status: 400 }
      );
    }

    const result = await withDbTransaction((db) => {
      const booking = db.hallBookings.find((b) => b.id === parsed.data.bookingId);
      if (!booking) {
        return { status: 404, error: "Booking not found." } as const;
      }

      const now = new Date().toISOString();
      const record = {
        id: `pay-${randomUUID()}`,
        bookingId: booking.id,
        customerId: booking.customerId,
        amount: Math.round(parsed.data.amount),
        paymentType: parsed.data.paymentType,
        method: parsed.data.method,
        referenceNo: parsed.data.referenceNo,
        status:
          parsed.data.paymentType === "Refund"
            ? ("Refunded" as const)
            : ("Verified" as const),
        isDemo: parsed.data.isDemo,
        recordedBy: auth.session.userId,
        notes: parsed.data.notes,
        paidAt: parsed.data.paidAt || now,
        createdAt: now,
      };
      db.bookingPayments.unshift(record);

      if (parsed.data.paymentType === "Advance") {
        booking.advanceAmount = Math.max(booking.advanceAmount, record.amount);
      }

      recalcBookingPaymentTotals(db, booking);

      db.bookingStatusHistory.push({
        id: `hist-${randomUUID()}`,
        bookingId: booking.id,
        previousStatus: booking.status,
        newStatus: booking.status,
        changedBy: auth.session.userId,
        changedByName: auth.session.fullName,
        note: `Verified ${record.paymentType.toLowerCase()} payment of ₹${record.amount.toLocaleString(
          "en-IN"
        )} via ${record.method} (Ref: ${record.referenceNo}).`,
        createdAt: now,
      });

      return { status: 201, payment: record, booking } as const;
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    publishRealtimeEvent({
      type: "payment_changed",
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

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to record payment." }, { status: 500 });
  }
}
