"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { OwnerPortalShell } from "@/components/OwnerPortalShell";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { formatINR } from "@/lib/time-utils";

interface PaymentRow {
  id: string;
  bookingRef: string;
  eventName: string;
  customerName: string;
  hallName: string;
  amount: number;
  paymentType: string;
  method: string;
  referenceNo: string;
  status: string;
  isDemo: boolean;
  paidAt: string;
}

interface BookingOption {
  id: string;
  bookingRef: string;
  eventName: string;
  customerName: string;
  pendingAmount: number;
  totalAmount: number;
}

export default function OwnerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [bookings, setBookings] = useState<BookingOption[]>([]);
  const [summary, setSummary] = useState({
    totalCollected: 0,
    totalRefunded: 0,
    totalOutstanding: 0,
    netRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [form, setForm] = useState({
    bookingId: "",
    amount: "",
    paymentType: "Advance" as "Advance" | "Balance" | "Refund",
    method: "UPI" as "Cash" | "UPI" | "Bank Transfer" | "Online Gateway",
    referenceNo: "",
    notes: "",
  });

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/owner/payments", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setPayments(data.payments || []);
      setBookings(data.bookings || []);
      if (data.summary) setSummary(data.summary);
      if (!form.bookingId && data.bookings?.[0]?.id) {
        setForm((p) => ({ ...p, bookingId: data.bookings[0].id }));
      }
    } finally {
      setLoading(false);
    }
  }, [form.bookingId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(loadData, ["payment_changed", "booking_changed"]);

  async function handleRecord(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/owner/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        amount: Number(form.amount),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Could not record payment." });
      return;
    }
    setModalOpen(false);
    setForm((p) => ({ ...p, amount: "", referenceNo: "", notes: "" }));
    setFeedback({
      type: "ok",
      text: "Verified payment recorded and customer balance updated live.",
    });
    loadData();
  }

  return (
    <OwnerPortalShell
      title="Payment Tracking"
      subtitle="Record verified Cash, UPI, Bank Transfer, and Online Gateway payments."
      actions={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-gold rounded-full px-5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Record Verified Payment
        </button>
      }
    >
      <div className="mb-5 rounded-2xl bg-[#F7F0DF] border border-[#E8D8B5] px-5 py-3 text-xs text-[#5C4B3F] flex items-center gap-2">
        <Info className="w-4 h-4 text-[#9A7738] shrink-0" />
        Demo sample entries are clearly marked DEMO. Bookings are never marked Paid until verified or recorded here.
      </div>

      {feedback && (
        <div
          className={`mb-5 rounded-2xl p-4 text-sm flex items-center gap-2 border ${
            feedback.type === "ok"
              ? "bg-[#E8F1EC] border-[#BBD6C7] text-[#285E45]"
              : "bg-[#F4DCE5] border-[#E5C1CE] text-[#6E3E50]"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
        </div>
      ) : (
        <div className="space-y-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: "Total Collected", value: formatINR(summary.totalCollected) },
              { label: "Net Revenue", value: formatINR(summary.netRevenue) },
              { label: "Outstanding Balance", value: formatINR(summary.totalOutstanding) },
              { label: "Total Refunded", value: formatINR(summary.totalRefunded) },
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

          <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] overflow-hidden shadow-[0_14px_40px_-24px_rgba(48,37,30,0.16)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-[#FFFDF8] border-b border-[#E8D8B5] text-[10.5px] uppercase tracking-[0.18em] text-[#9A7738]">
                  <tr>
                    <th className="py-4 px-5 font-medium">Reference</th>
                    <th className="py-4 px-4 font-medium">Booking / Customer</th>
                    <th className="py-4 px-4 font-medium">Type &amp; Method</th>
                    <th className="py-4 px-4 font-medium">Date</th>
                    <th className="py-4 px-4 font-medium">Status</th>
                    <th className="py-4 px-5 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D8B5]/60">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FFFDF8]">
                      <td className="py-4 px-5 font-mono text-xs text-[#7A5C27]">
                        {p.referenceNo}
                        {p.isDemo && (
                          <span className="ml-2 rounded-full bg-[#ECECEC] px-2 py-0.5 text-[9px] font-sans text-[#666]">
                            DEMO
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-xs">
                        <p className="font-medium text-[#30251E]">{p.eventName}</p>
                        <p className="text-[#7C6A5C]">
                          {p.customerName} · {p.bookingRef}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#5C4B3F]">
                        {p.paymentType} · {p.method}
                      </td>
                      <td className="py-4 px-4 text-xs text-[#7C6A5C]">
                        {new Date(p.paidAt).toLocaleDateString("en-IN")}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                            p.status === "Refunded"
                              ? "bg-[#ECECEC] text-[#666]"
                              : "bg-[#E8F1EC] text-[#285E45]"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right font-serif text-lg font-semibold text-[#30251E]">
                        {p.paymentType === "Refund" ? "-" : ""}
                        {formatINR(p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1D1510]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleRecord}
            className="w-full max-w-md rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-7 shadow-2xl space-y-4"
          >
            <h3 className="font-serif text-2xl text-[#30251E]">
              Record Verified Payment
            </h3>
            <div>
              <label className="block text-xs font-medium mb-1">Booking</label>
              <select
                value={form.bookingId}
                onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
              >
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bookingRef} — {b.customerName} (Due: {formatINR(b.pendingAmount)})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Amount (INR)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Type</label>
                <select
                  value={form.paymentType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      paymentType: e.target.value as "Advance" | "Balance" | "Refund",
                    })
                  }
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
                >
                  <option>Advance</option>
                  <option>Balance</option>
                  <option>Refund</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Method</label>
                <select
                  value={form.method}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      method: e.target.value as
                        | "Cash"
                        | "UPI"
                        | "Bank Transfer"
                        | "Online Gateway",
                    })
                  }
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
                >
                  <option>UPI</option>
                  <option>Cash</option>
                  <option>Bank Transfer</option>
                  <option>Online Gateway</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Reference No.</label>
                <input
                  required
                  placeholder="UPI/NEFT/Receipt #"
                  value={form.referenceNo}
                  onChange={(e) => setForm({ ...form, referenceNo: e.target.value })}
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn-gold flex-1 rounded-full py-2.5 text-xs font-medium cursor-pointer">
                Save Verified Payment
              </button>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-[#E8D8B5] px-5 py-2.5 text-xs cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </OwnerPortalShell>
  );
}
