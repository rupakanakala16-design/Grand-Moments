"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { CustomerPortalShell } from "@/components/CustomerPortalShell";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/PortalBadges";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { formatINR, formatReadableDate } from "@/lib/time-utils";
import type { BookingCancellationRecord, EnrichedBooking } from "@/lib/types";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<EnrichedBooking[]>([]);
  const [cancellations, setCancellations] = useState<BookingCancellationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setBookings(data.bookings || []);
      setCancellations(data.cancellations || []);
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

  async function runAction(
    bookingId: string,
    payload: { action: "submit_request" | "release_hold" | "request_cancellation"; reason?: string }
  ) {
    setFeedback(null);
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Action failed." });
      return;
    }
    setFeedback({
      type: "ok",
      text:
        payload.action === "submit_request"
          ? "Reservation request submitted for owner confirmation."
          : payload.action === "release_hold"
          ? "Request cancelled and time slot reopened live."
          : "Cancellation request sent. Slot stays reserved until owner approves.",
    });
    setCancelTarget(null);
    setCancelReason("");
    loadData();
  }

  return (
    <CustomerPortalShell
      title="My Bookings & Holds"
      subtitle="Submit temporary holds for approval, view booking timelines, or request cancellations under venue policy."
    >
      {feedback && (
        <div
          className={`mb-6 rounded-2xl p-4 text-sm flex items-center gap-2.5 border ${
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
      ) : bookings.length === 0 ? (
        <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-12 text-center">
          <p className="font-serif text-2xl text-[#30251E] mb-2">
            No bookings yet
          </p>
          <p className="text-sm text-[#7C6A5C] mb-6">
            Choose an open date on our live white &amp; gold availability calendar.
          </p>
          <Link
            href="/availability"
            className="btn-gold inline-flex rounded-full px-7 py-3 text-sm font-medium"
          >
            Open Live Calendar
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((b) => {
            const pendingCancel = cancellations.find(
              (c) => c.bookingId === b.id && c.status === "Requested"
            );
            return (
              <div
                key={b.id}
                className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-7 shadow-[0_14px_40px_-24px_rgba(48,37,30,0.16)]"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] bg-[#F7F0DF] text-[#7A5C27] px-3 py-0.5 rounded-full">
                        {b.bookingRef}
                      </span>
                      <BookingStatusBadge status={b.status} />
                      <PaymentStatusBadge status={b.paymentStatus} />
                      {pendingCancel && (
                        <span className="rounded-full bg-[#EDE0BE] text-[#5C4419] px-2.5 py-0.5 text-[10.5px] font-medium">
                          Cancellation Under Review ({pendingCancel.refundPercentage}% est. refund)
                        </span>
                      )}
                    </div>

                    <h2 className="font-serif text-2xl text-[#30251E]">
                      {b.eventName}
                    </h2>
                    <p className="text-sm text-[#5C4B3F]">
                      <strong>{b.hallName}</strong> · {formatReadableDate(b.eventDate)} ·{" "}
                      {b.slotLabel} · {b.guestCount} guests
                    </p>
                    {b.holdExpiresAt && b.status === "Temporarily Reserved" && (
                      <p className="text-xs text-[#7A5C27] bg-[#F7F0DF] inline-block px-3 py-1 rounded-full">
                        Hold expires at{" "}
                        {new Date(b.holdExpiresAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    )}
                    {b.notes && (
                      <p className="text-xs text-[#7C6A5C] font-light">{b.notes}</p>
                    )}
                  </div>

                  <div className="lg:text-right space-y-2 shrink-0">
                    <p className="font-serif text-2xl font-semibold text-[#30251E]">
                      {formatINR(b.totalAmount)}
                    </p>
                    <p className="text-xs text-[#5C4B3F]">
                      Paid: <strong className="text-[#285E45]">{formatINR(b.paidAmount)}</strong> ·
                      Pending: <strong className="text-[#7A5C27]">{formatINR(b.pendingAmount)}</strong>
                    </p>

                    <div className="flex flex-wrap lg:justify-end gap-2 pt-2">
                      {b.status === "Temporarily Reserved" && (
                        <>
                          <button
                            type="button"
                            onClick={() => runAction(b.id, { action: "submit_request" })}
                            className="btn-gold rounded-full px-4 py-2 text-xs font-medium cursor-pointer"
                          >
                            Submit for Approval
                          </button>
                          <button
                            type="button"
                            onClick={() => runAction(b.id, { action: "release_hold" })}
                            className="rounded-full border border-[#E5C1CE] bg-[#F4DCE5]/45 text-[#6E3E50] px-4 py-2 text-xs font-medium cursor-pointer"
                          >
                            Release Hold
                          </button>
                        </>
                      )}
                      {b.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() => runAction(b.id, { action: "release_hold" })}
                          className="rounded-full border border-[#E5C1CE] bg-[#F4DCE5]/45 text-[#6E3E50] px-4 py-2 text-xs font-medium cursor-pointer"
                        >
                          Cancel Request
                        </button>
                      )}
                      {b.status === "Confirmed" && !pendingCancel && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b.id)}
                          className="rounded-full border border-[#E5C1CE] text-[#7A4458] px-4 py-2 text-xs font-medium hover:bg-[#F4DCE5]/50 cursor-pointer"
                        >
                          Request Cancellation
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Inline Cancellation Form */}
                {cancelTarget === b.id && (
                  <div className="mt-5 pt-5 border-t border-[#E8D8B5] flex flex-col sm:flex-row gap-3">
                    <input
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Briefly describe your cancellation reason..."
                      className="flex-1 rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-2.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        runAction(b.id, {
                          action: "request_cancellation",
                          reason: cancelReason,
                        })
                      }
                      className="rounded-full bg-[#30251E] text-[#FFF9F0] px-5 py-2.5 text-xs font-medium cursor-pointer"
                    >
                      Submit Request
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCancelTarget(null);
                        setCancelReason("");
                      }}
                      className="rounded-full border border-[#E8D8B5] px-4 py-2.5 text-xs text-[#5C4B3F] cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                )}

                {/* Status History Trail */}
                {b.history.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-[#E8D8B5]/70">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#9A7738] font-medium mb-2">
                      Booking Status Timeline
                    </p>
                    <div className="space-y-1.5">
                      {b.history.slice(0, 3).map((h) => (
                        <p key={h.id} className="text-[11.5px] text-[#7C6A5C]">
                          <strong className="text-[#30251E]">{h.newStatus}</strong> —{" "}
                          {h.note} ({new Date(h.createdAt).toLocaleDateString("en-IN")})
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </CustomerPortalShell>
  );
}
