import { NextResponse } from "next/server";
import { enrichBookings, readDb } from "@/lib/server/db";
import { requireOwner } from "@/lib/server/auth";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const hallId = searchParams.get("hallId");
  const status = searchParams.get("status");
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const db = await readDb();
  let bookings = enrichBookings(db, db.hallBookings);

  if (hallId && hallId !== "all") {
    bookings = bookings.filter((b) => b.hallId === hallId);
  }
  if (status && status !== "all") {
    bookings = bookings.filter((b) => b.status === status);
  }
  if (q) {
    bookings = bookings.filter(
      (b) =>
        b.customerName.toLowerCase().includes(q) ||
        b.eventName.toLowerCase().includes(q) ||
        b.customerPhone.toLowerCase().includes(q) ||
        b.bookingRef.toLowerCase().includes(q)
    );
  }

  let blockedDates = db.blockedDates.map((bl) => ({
    ...bl,
    hallName: db.functionHalls.find((h) => h.id === bl.hallId)?.name ?? "Hall",
  }));
  if (hallId && hallId !== "all") {
    blockedDates = blockedDates.filter((bl) => bl.hallId === hallId);
  }

  return NextResponse.json({
    halls: db.functionHalls,
    bookings,
    blockedDates,
  });
}
