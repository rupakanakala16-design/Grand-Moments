"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { OwnerPortalShell } from "@/components/OwnerPortalShell";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { formatINR, formatReadableDate } from "@/lib/time-utils";

interface CancellationRow {
  id: string;
  bookingRef: string;
  eventName: string;
  eventDate: string;
  slotLabel: string;
  hallName: string;
  customerName: string;
  customerPhone: string;
  reason: string;
  policyTier: string;
  refundPercentage: number;
  refundAmount: number;
  paidAmount: number;
  status: "Requested" | "Approved" | "Rejected";
  adminNote: string;
}

export default function OwnerCancellationsPage() {
  const [rows, setRows] = useState<CancellationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/owner/cancellations", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setRows(data.cancellations || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(loadData, ["cancellation_changed", "booking_changed"]);

  async function decide(id: string, decision: "Approved" | "Rejected", refundAmount: number) {
    setFeedback(null);
    const res = await fetch("/api/owner/cancellations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, decision, refundAmount }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Unable to review request." });
      return;
    }
    setFeedback({
      type: "ok",
      text:
        decision === "Approved"
          ? "Cancellation approved. Hall slot has now been released back to the live calendar."
          : "Cancellation rejected. Booking remains active.",
    });
    loadData();
  }

  return (
    <OwnerPortalShell
      title="Cancellation & Refund Queue"
      subtitle="Availability is released ONLY after cancellation approval is confirmed."
    >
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
      ) : rows.length === 0 ? (
        <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-12 text-center text-sm text-[#7C6A5C]">
          No cancellation requests on record.
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((c) => (
            <div
              key={c.id}
              className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-7 shadow-[0_14px_40px_-24px_rgba(48,37,30,0.16)]"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-[#9A7738]">
                      {c.bookingRef}
                    </span>
                    <span
                      className={`rounded-full px-3 py-0.5 text-[10.5px] font-medium ${
                        c.status === "Requested"
                          ? "bg-[#EDE0BE] text-[#5C4419]"
                          : c.status === "Approved"
                          ? "bg-[#E8F1EC] text-[#285E45]"
                          : "bg-[#F4DCE5] text-[#6E3E50]"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl text-[#30251E]">
                    {c.eventName}
                  </h2>
                  <p className="text-xs text-[#5C4B3F]">
                    {c.hallName} · {formatReadableDate(c.eventDate)} · {c.slotLabel} ·{" "}
                    {c.customerName} ({c.customerPhone})
                  </p>
                  <p className="text-sm text-[#30251E] bg-[#FFFDF8] border border-[#E8D8B5] rounded-xl p-3">
                    <strong>Reason:</strong> {c.reason}
                  </p>
                </div>

                <div className="lg:text-right space-y-2 shrink-0 min-w-[230px]">
                  <p className="text-xs text-[#7C6A5C]">{c.policyTier}</p>
                  <p className="font-serif text-2xl font-semibold text-[#30251E]">
                    Refund: {formatINR(c.refundAmount)}
                  </p>
                  <p className="text-xs text-[#5C4B3F]">
                    From verified paid: {formatINR(c.paidAmount)} ({c.refundPercentage}%)
                  </p>
                  {c.status === "Requested" && (
                    <div className="flex flex-wrap lg:justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => decide(c.id, "Approved", c.refundAmount)}
                        className="btn-gold rounded-full px-4 py-2 text-xs font-medium cursor-pointer"
                      >
                        Approve &amp; Release Slot
                      </button>
                      <button
                        type="button"
                        onClick={() => decide(c.id, "Rejected", 0)}
                        className="rounded-full bg-[#F4DCE5] text-[#6E3E50] px-4 py-2 text-xs font-medium cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </OwnerPortalShell>
  );
}
