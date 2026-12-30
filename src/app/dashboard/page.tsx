"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CalendarDays,
  CreditCard,
  Clock,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { CustomerPortalShell } from "@/components/CustomerPortalShell";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/PortalBadges";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { formatINR, formatReadableDate } from "@/lib/time-utils";
import type { EnrichedBooking } from "@/lib/types";

export default function CustomerDashboardPage() {
  const [bookings, setBookings] = useState<EnrichedBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setBookings(data.bookings || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(loadData, [
    "booking_changed",
    "payment_changed",
    "cancellation_changed",
  ]);

  const activeBookings = bookings.filter(
    (b) => b.status !== "Cancelled" && b.status !== "Rejected"
  );
  const confirmedCount = bookings.filter((b) => b.status === "Confirmed").length;
  const totalPaid = bookings.reduce((s, b) => s + b.paidAmount, 0);
  const totalPending = activeBookings.reduce((s, b) => s + b.pendingAmount, 0);

  return (
    <CustomerPortalShell
      title="Your Celebrations Overview"
      subtitle="Track live booking confirmations, active holds, payment balances, and upcoming event dates."
    >
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: "Total Bookings", value: bookings.length, icon: CalendarCheck },
              { label: "Confirmed Events", value: confirmedCount, icon: Clock },
              { label: "Verified Paid", value: formatINR(totalPaid), icon: CreditCard },
              { label: "Pending Balance", value: formatINR(totalPending), icon: CalendarDays },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-3xl bg-[#FFFFFF] border border-[#E8D8B5] p-6 shadow-[0_14px_38px_-24px_rgba(48,37,30,0.16)]"
                >
                  <div className="w-10 h-10 rounded-2xl bg-[#F7F0DF] border border-[#E8D8B5] flex items-center justify-center text-[#9A7738] mb-3">
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#7C6A5C]">
                    {stat.label}
                  </p>
                  <p className="font-serif text-3xl text-[#30251E] font-medium mt-1">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-8 shadow-[0_18px_50px_-28px_rgba(48,37,30,0.14)]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="font-serif text-2xl text-[#30251E]">
                  Recent Reservations
                </h2>
                <p className="text-xs text-[#7C6A5C] mt-0.5">
                  Updates live whenever the venue desk confirms, edits, or records payments.
                </p>
              </div>
              <Link
                href="/availability"
                className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium"
              >
                Book Another Date
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {bookings.length === 0 ? (
              <div className="text-center py-12 text-sm text-[#7C6A5C]">
                You haven&apos;t made any hall bookings yet.{" "}
                <Link href="/availability" className="text-[#7A5C27] underline">
                  Explore live availability
                </Link>
                .
              </div>
            ) : (
              <div className="space-y-3.5">
                {bookings.slice(0, 5).map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-[#FFFDF8] border border-[#E8D8B5] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[10.5px] font-mono text-[#9A7738] bg-[#F7F0DF] px-2.5 py-0.5 rounded-full">
                          {b.bookingRef}
                        </span>
                        <BookingStatusBadge status={b.status} />
                        <PaymentStatusBadge status={b.paymentStatus} />
                      </div>
                      <h3 className="font-serif text-xl text-[#30251E]">
                        {b.eventName}
                      </h3>
                      <p className="text-xs text-[#5C4B3F] mt-0.5">
                        {b.hallName} · {formatReadableDate(b.eventDate)} · {b.slotLabel}
                      </p>
                    </div>
                    <div className="text-left md:text-right shrink-0">
                      <p className="font-serif text-xl font-semibold text-[#30251E]">
                        {formatINR(b.totalAmount)}
                      </p>
                      <p className="text-xs text-[#7C6A5C]">
                        Paid: {formatINR(b.paidAmount)} · Pending: {formatINR(b.pendingAmount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/my-bookings"
                className="text-xs font-medium text-[#7A5C27] hover:underline"
              >
                Manage All Bookings →
              </Link>
              <Link
                href="/my-payments"
                className="text-xs font-medium text-[#7A5C27] hover:underline"
              >
                View Payment Receipts →
              </Link>
            </div>
          </div>
        </div>
      )}
    </CustomerPortalShell>
  );
}
