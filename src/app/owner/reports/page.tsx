"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { OwnerPortalShell } from "@/components/OwnerPortalShell";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { formatINR } from "@/lib/time-utils";

interface ReportData {
  summary: {
    dailyBookings: number;
    weeklyBookings: number;
    monthlyBookings: number;
    totalCollected: number;
    totalRefunds: number;
    totalOutstanding: number;
    cancelledBookings: number;
    pendingCancellationRequests: number;
  };
  hallWiseRevenue: Array<{
    hallId: string;
    hallName: string;
    bookingsCount: number;
    bookedValue: number;
    collected: number;
    outstanding: number;
  }>;
  paymentMethods: Array<{ method: string; total: number }>;
}

export default function OwnerReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/owner/reports", { cache: "no-store" });
      if (!res.ok) return;
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(loadData);

  const maxBooked = Math.max(
    ...(data?.hallWiseRevenue.map((h) => h.bookedValue) ?? [1]),
    1
  );

  return (
    <OwnerPortalShell
      title="Revenue & Operational Reports"
      subtitle="Live analytics covering bookings, hall-wise revenue, collections, balances, and cancellations."
    >
      {loading || !data ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {[
              { label: "Daily Bookings", value: data.summary.dailyBookings },
              { label: "Weekly Bookings", value: data.summary.weeklyBookings },
              { label: "Monthly Bookings", value: data.summary.monthlyBookings },
              { label: "Cancelled Events", value: data.summary.cancelledBookings },
              { label: "Total Collected", value: formatINR(data.summary.totalCollected) },
              { label: "Outstanding Balances", value: formatINR(data.summary.totalOutstanding) },
              { label: "Total Refunds", value: formatINR(data.summary.totalRefunds) },
              { label: "Pending Cancellations", value: data.summary.pendingCancellationRequests },
            ].map((k) => (
              <div
                key={k.label}
                className="rounded-3xl bg-[#FFFFFF] border border-[#E8D8B5] p-6"
              >
                <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#9A7738]">
                  {k.label}
                </p>
                <p className="font-serif text-3xl text-[#30251E] mt-1">
                  {k.value}
                </p>
              </div>
            ))}
          </div>

          {/* Hall-wise Revenue Bars */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-7">
            <div className="xl:col-span-8 rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-[#30251E] mb-6">
                Hall-Wise Revenue Performance
              </h2>
              <div className="space-y-5">
                {data.hallWiseRevenue.map((h) => {
                  const pct = Math.round((h.bookedValue / maxBooked) * 100);
                  return (
                    <div key={h.hallId}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm mb-1.5">
                        <span className="font-medium text-[#30251E]">
                          {h.hallName}{" "}
                          <span className="text-xs text-[#7C6A5C] font-normal">
                            ({h.bookingsCount} active)
                          </span>
                        </span>
                        <span className="font-serif text-base font-semibold text-[#7A5C27]">
                          {formatINR(h.bookedValue)}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#F7F0DF] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#D3B06B] to-[#9A7738]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-[#7C6A5C] mt-1">
                        Collected: {formatINR(h.collected)} · Outstanding:{" "}
                        {formatINR(h.outstanding)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="xl:col-span-4 rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-[#30251E] mb-6">
                Collection by Method
              </h2>
              <div className="space-y-3.5">
                {data.paymentMethods.map((pm) => (
                  <div
                    key={pm.method}
                    className="rounded-2xl bg-[#FFFDF8] border border-[#E8D8B5] p-4 flex items-center justify-between"
                  >
                    <span className="text-sm text-[#30251E]">{pm.method}</span>
                    <span className="font-serif text-xl text-[#7A5C27] font-semibold">
                      {formatINR(pm.total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </OwnerPortalShell>
  );
}
