import { NextResponse } from "next/server";
import { readDb } from "@/lib/server/db";
import { requireAuth } from "@/lib/server/auth";

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if ("error" in auth) return auth.error;

  const db = await readDb();
  const myBookings = db.hallBookings.filter((b) => b.userId === auth.session.userId);
  const myBookingIds = new Set(myBookings.map((b) => b.id));
  const hallMap = new Map(db.functionHalls.map((h) => [h.id, h.name]));
  const bookingMap = new Map(myBookings.map((b) => [b.id, b]));

  const payments = db.bookingPayments
    .filter((p) => myBookingIds.has(p.bookingId))
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt))
    .map((p) => {
      const b = bookingMap.get(p.bookingId);
      return {
        ...p,
        bookingRef: b?.bookingRef ?? "",
        eventName: b?.eventName ?? "",
        hallName: b ? hallMap.get(b.hallId) ?? "" : "",
      };
    });

  const summary = {
    totalContracted: myBookings
      .filter((b) => b.status !== "Cancelled" && b.status !== "Rejected")
      .reduce((sum, b) => sum + b.totalAmount, 0),
    totalPaid: myBookings.reduce((sum, b) => sum + b.paidAmount, 0),
    totalPending: myBookings
      .filter((b) => b.status !== "Cancelled" && b.status !== "Rejected")
      .reduce((sum, b) => sum + b.pendingAmount, 0),
    totalRefunds: payments
      .filter((p) => p.paymentType === "Refund" || p.status === "Refunded")
      .reduce((sum, p) => sum + p.amount, 0),
  };

  return NextResponse.json({ payments, summary });
}
