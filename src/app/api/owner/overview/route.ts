import { NextResponse } from "next/server";
import { enrichBookings, readDb } from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";
import { todayDateKey } from "@/lib/time-utils";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const db = await readDb();
  const today = todayDateKey();
  const currentMonthPrefix = today.slice(0, 7);

  const activeBookings = db.hallBookings.filter(
    (b) => b.status !== "Cancelled" && b.status !== "Rejected"
  );
  const todaysEvents = activeBookings.filter((b) => b.eventDate === today);
  const upcomingEvents = activeBookings
    .filter((b) => b.eventDate > today)
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));

  const confirmedBookings = db.hallBookings.filter((b) => b.status === "Confirmed");
  const pendingBookings = db.hallBookings.filter(
    (b) => b.status === "Pending" || b.status === "Temporarily Reserved"
  );
  const pendingEnquiries = db.bookingEnquiries.filter((e) => e.status === "New");
  const pendingCancellations = db.bookingCancellations.filter(
    (c) => c.status === "Requested"
  );

  const monthlyRevenue = db.bookingPayments
    .filter(
      (p) =>
        p.status === "Verified" &&
        p.paymentType !== "Refund" &&
        p.paidAt.startsWith(currentMonthPrefix)
    )
    .reduce((sum, p) => sum + p.amount, 0);

  const totalCollected = db.bookingPayments
    .filter((p) => p.status === "Verified" && p.paymentType !== "Refund")
    .reduce((sum, p) => sum + p.amount, 0);

  const outstandingPayments = activeBookings.reduce(
    (sum, b) => sum + b.pendingAmount,
    0
  );

  return NextResponse.json({
    metrics: {
      totalHalls: db.functionHalls.length,
      activeHalls: db.functionHalls.filter((h) => h.isActive).length,
      totalBookings: db.hallBookings.length,
      todaysEvents: todaysEvents.length,
      upcomingEvents: upcomingEvents.length,
      pendingEnquiries: pendingEnquiries.length,
      pendingApprovals: pendingBookings.length,
      pendingCancellations: pendingCancellations.length,
      confirmedBookings: confirmedBookings.length,
      monthlyRevenue,
      totalCollected,
      outstandingPayments,
    },
    todaysSchedule: enrichBookings(db, todaysEvents),
    upcomingSchedule: enrichBookings(db, upcomingEvents.slice(0, 6)),
    recentEnquiries: db.bookingEnquiries.slice(0, 5),
    pendingCancellationsCount: pendingCancellations.length,
  });
}
