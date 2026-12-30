"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Search, Phone, Mail } from "lucide-react";
import { OwnerPortalShell } from "@/components/OwnerPortalShell";
import { BookingStatusBadge } from "@/components/PortalBadges";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { formatINR, formatReadableDate } from "@/lib/time-utils";
import type { BookingStatus } from "@/lib/types";

interface CustomerRow {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  bookingCount: number;
  totalBookedAmount: number;
  totalPaidAmount: number;
  pendingAmount: number;
  bookings: Array<{
    id: string;
    bookingRef: string;
    eventName: string;
    eventDate: string;
    hallName: string;
    slotLabel: string;
    status: BookingStatus;
    totalAmount: number;
    paidAmount: number;
  }>;
}

export default function OwnerCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/owner/customers${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      setCustomers(data.customers || []);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(loadData, ["booking_changed", "payment_changed"]);

  return (
    <OwnerPortalShell
      title="Customer Directory"
      subtitle="View guest contact details, event histories, total booking values, and payment balances."
      actions={
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#9A7738] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, phone, email..."
            className="rounded-full bg-[#FFFFFF] border border-[#E8D8B5] pl-8 pr-4 py-2 text-xs"
          />
        </div>
      }
    >
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
        </div>
      ) : (
        <div className="space-y-5">
          {customers.map((c) => (
            <div
              key={c.id}
              className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-7 shadow-[0_14px_40px_-24px_rgba(48,37,30,0.16)]"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E8D8B5]/80">
                <div>
                  <h2 className="font-serif text-2xl text-[#30251E]">
                    {c.fullName}
                  </h2>
                  <div className="mt-1 flex flex-wrap gap-4 text-xs text-[#5C4B3F]">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#C6A15B]" />
                      {c.phone || "—"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#C6A15B]" />
                      {c.email}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-5 text-left lg:text-right">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#9A7738]">
                      Total Booked
                    </p>
                    <p className="font-serif text-xl text-[#30251E]">
                      {formatINR(c.totalBookedAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#285E45]">
                      Paid
                    </p>
                    <p className="font-serif text-xl text-[#285E45]">
                      {formatINR(c.totalPaidAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#7A5C27]">
                      Balance
                    </p>
                    <p className="font-serif text-xl text-[#7A5C27]">
                      {formatINR(c.pendingAmount)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#9A7738] font-medium">
                  Event History ({c.bookingCount})
                </p>
                {c.bookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl bg-[#FFFDF8] border border-[#E8D8B5]/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-mono text-[#9A7738] mr-2">
                        {b.bookingRef}
                      </span>
                      <strong className="text-[#30251E]">{b.eventName}</strong>
                      <span className="text-[#7C6A5C] ml-2">
                        · {b.hallName} · {formatReadableDate(b.eventDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[#30251E] font-medium">
                        {formatINR(b.paidAmount)} / {formatINR(b.totalAmount)}
                      </span>
                      <BookingStatusBadge status={b.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </OwnerPortalShell>
  );
}
