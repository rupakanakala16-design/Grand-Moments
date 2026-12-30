import { NextResponse } from "next/server";
import { readDb } from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const db = await readDb();
  const hallMap = new Map(db.functionHalls.map((h) => [h.id, h.name]));

  const customers = db.bookingCustomers
    .map((cust) => {
      const bookings = db.hallBookings
        .filter((b) => b.customerId === cust.id)
        .sort((a, b) => b.eventDate.localeCompare(a.eventDate));
      const payments = db.bookingPayments
        .filter((p) => p.customerId === cust.id)
        .sort((a, b) => b.paidAt.localeCompare(a.paidAt));

      const totalBookedAmount = bookings
        .filter((b) => b.status !== "Cancelled" && b.status !== "Rejected")
        .reduce((sum, b) => sum + b.totalAmount, 0);
      const totalPaidAmount = payments
        .filter((p) => p.status === "Verified" && p.paymentType !== "Refund")
        .reduce((sum, p) => sum + p.amount, 0);

      return {
        ...cust,
        bookingCount: bookings.length,
        totalBookedAmount,
        totalPaidAmount,
        pendingAmount: Math.max(0, totalBookedAmount - totalPaidAmount),
        bookings: bookings.map((b) => ({
          id: b.id,
          bookingRef: b.bookingRef,
          eventName: b.eventName,
          eventDate: b.eventDate,
          hallName: hallMap.get(b.hallId) ?? "",
          slotLabel: b.slotLabel,
          status: b.status,
          totalAmount: b.totalAmount,
          paidAmount: b.paidAmount,
          pendingAmount: b.pendingAmount,
          paymentStatus: b.paymentStatus,
        })),
        payments,
      };
    })
    .filter((c) => {
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.totalBookedAmount - a.totalBookedAmount);

  return NextResponse.json({ customers });
}
