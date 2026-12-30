import { NextResponse } from "next/server";
import { readDb } from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";
import { addDaysKey, todayDateKey } from "@/lib/time-utils";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const db = await readDb();
  const today = todayDateKey();
  const weekStart = addDaysKey(today, -6);
  const monthPrefix = today.slice(0, 7);

  const activeBookings = db.hallBookings.filter(
    (b) => b.status !== "Cancelled" && b.status !== "Rejected"
  );

  const dailyBookings = db.hallBookings.filter((b) => b.eventDate === today).length;
  const weeklyBookings = db.hallBookings.filter(
    (b) => b.eventDate >= weekStart && b.eventDate <= addDaysKey(today, 7)
  ).length;
  const monthlyBookings = db.hallBookings.filter((b) =>
    b.eventDate.startsWith(monthPrefix)
  ).length;

  const hallWiseRevenue = db.functionHalls.map((hall) => {
    const bks = activeBookings.filter((b) => b.hallId === hall.id);
    const bookedValue = bks.reduce((s, b) => s + b.totalAmount, 0);
    const collected = bks.reduce((s, b) => s + b.paidAmount, 0);
    const outstanding = bks.reduce((s, b) => s + b.pendingAmount, 0);
    return {
      hallId: hall.id,
      hallName: hall.name,
      bookingsCount: bks.length,
      bookedValue,
      collected,
      outstanding,
    };
  });

  const paymentMethods = ["Cash", "UPI", "Bank Transfer", "Online Gateway"].map(
    (method) => ({
      method,
      total: db.bookingPayments
        .filter(
          (p) =>
            p.method === method &&
            p.status === "Verified" &&
            p.paymentType !== "Refund"
        )
        .reduce((s, p) => s + p.amount, 0),
    })
  );

  const totalCollected = db.bookingPayments
    .filter((p) => p.status === "Verified" && p.paymentType !== "Refund")
    .reduce((s, p) => s + p.amount, 0);
  const totalRefunds = db.bookingPayments
    .filter((p) => p.status === "Refunded" || p.paymentType === "Refund")
    .reduce((s, p) => s + p.amount, 0);
  const totalOutstanding = activeBookings.reduce((s, b) => s + b.pendingAmount, 0);

  return NextResponse.json({
    summary: {
      dailyBookings,
      weeklyBookings,
      monthlyBookings,
      totalCollected,
      totalRefunds,
      totalOutstanding,
      cancelledBookings: db.hallBookings.filter((b) => b.status === "Cancelled").length,
      pendingCancellationRequests: db.bookingCancellations.filter(
        (c) => c.status === "Requested"
      ).length,
    },
    hallWiseRevenue,
    paymentMethods,
    cancellations: db.bookingCancellations,
  });
}
