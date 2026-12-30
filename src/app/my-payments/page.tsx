"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Info } from "lucide-react";
import { CustomerPortalShell } from "@/components/CustomerPortalShell";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { formatINR } from "@/lib/time-utils";

interface CustomerPayment {
  id: string;
  bookingRef: string;
  eventName: string;
  hallName: string;
  amount: number;
  paymentType: string;
  method: string;
  referenceNo: string;
  status: string;
  isDemo: boolean;
  paidAt: string;
}

export default function MyPaymentsPage() {
  const [payments, setPayments] = useState<CustomerPayment[]>([]);
  const [summary, setSummary] = useState({
    totalContracted: 0,
    totalPaid: 0,
    totalPending: 0,
    totalRefunds: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/customer/payments", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setPayments(data.payments || []);
      if (data.summary) setSummary(data.summary);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(loadData, ["payment_changed", "cancellation_changed"]);

  return (
    <CustomerPortalShell
      title="My Payments & Receipts"
      subtitle="Review verified advances, balance installments, pending dues, and approved cancellation refunds."
    >
      <div className="mb-6 rounded-2xl bg-[#F7F0DF] border border-[#E8D8B5] px-5 py-3.5 text-xs text-[#5C4B3F] flex items-center gap-2.5">
        <Info className="w-4 h-4 text-[#9A7738] shrink-0" />
        <span>
          Demonstration notice: Sample payment entries are labelled as demo data. Bookings remain Unpaid until verified by the venue owner.
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
        </div>
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: "Total Booked Value", value: formatINR(summary.totalContracted) },
              { label: "Verified Paid", value: formatINR(summary.totalPaid) },
              { label: "Remaining Balance", value: formatINR(summary.totalPending) },
              { label: "Refunds Issued", value: formatINR(summary.totalRefunds) },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-3xl bg-[#FFFFFF] border border-[#E8D8B5] p-6"
              >
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#7C6A5C]">
                  {s.label}
                </p>
                <p className="font-serif text-3xl text-[#30251E] font-medium mt-1">
                  {s.value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] overflow-hidden shadow-[0_14px_40px_-24px_rgba(48,37,30,0.16)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-[#FFFDF8] border-b border-[#E8D8B5] text-[10.5px] uppercase tracking-[0.2em] text-[#9A7738]">
                  <tr>
                    <th className="py-4 px-6 font-medium">Reference</th>
                    <th className="py-4 px-4 font-medium">Event &amp; Hall</th>
                    <th className="py-4 px-4 font-medium">Type &amp; Method</th>
                    <th className="py-4 px-4 font-medium">Date</th>
                    <th className="py-4 px-4 font-medium">Status</th>
                    <th className="py-4 px-6 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D8B5]/60">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[#7C6A5C]">
                        No verified payments recorded yet.
                      </td>
                    </tr>
                  ) : (
                    payments.map((p) => (
                      <tr key={p.id} className="hover:bg-[#FFFDF8]">
                        <td className="py-4 px-6 font-mono text-xs text-[#7A5C27]">
                          {p.referenceNo}
                          {p.isDemo && (
                            <span className="ml-2 rounded-full bg-[#ECECEC] px-2 py-0.5 text-[9px] font-sans text-[#666]">
                              DEMO
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-medium text-[#30251E]">{p.eventName}</p>
                          <p className="text-[11px] text-[#7C6A5C]">
                            {p.hallName} · {p.bookingRef}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-[#5C4B3F]">
                          {p.paymentType} · {p.method}
                        </td>
                        <td className="py-4 px-4 text-[#7C6A5C]">
                          {new Date(p.paidAt).toLocaleDateString("en-IN")}
                        </td>
                        <td className="py-4 px-4">
                          <span className="rounded-full bg-[#F7F0DF] border border-[#E8D8B5] px-2.5 py-0.5 text-[10.5px] text-[#7A5C27]">
                            {p.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right font-serif text-lg font-semibold text-[#30251E]">
                          {p.paymentType === "Refund" ? "-" : ""}
                          {formatINR(p.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </CustomerPortalShell>
  );
}
