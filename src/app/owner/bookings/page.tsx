"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
} from "lucide-react";
import { OwnerPortalShell } from "@/components/OwnerPortalShell";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/PortalBadges";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { formatINR, formatReadableDate, todayDateKey } from "@/lib/time-utils";
import type {
  BookingEnquiryRecord,
  BookingStatus,
  EnrichedBooking,
  FunctionHallRecord,
} from "@/lib/types";

export default function OwnerBookingsPage() {
  const [bookings, setBookings] = useState<EnrichedBooking[]>([]);
  const [enquiries, setEnquiries] = useState<BookingEnquiryRecord[]>([]);
  const [halls, setHalls] = useState<FunctionHallRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"bookings" | "enquiries">("bookings");
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newBooking, setNewBooking] = useState(() => ({
    hallId: "",
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    eventName: "",
    eventType: "Wedding",
    eventDate: todayDateKey(),
    startHour: "9",
    endHour: "13",
    guestCount: "500",
    totalAmount: "60000",
    notes: "",
  }));

  useEffect(() => {
    fetch("/api/owner/halls")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.halls) && d.halls.length > 0) {
          setHalls(d.halls);
          setNewBooking((prev) => ({ ...prev, hallId: d.halls[0].id }));
        }
      })
      .catch(() => {});
  }, []);

  const loadData = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (q.trim()) params.set("q", q.trim());
    try {
      const res = await fetch(`/api/owner/bookings?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setBookings(data.bookings || []);
      setEnquiries(data.enquiries || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, q]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(loadData, ["booking_changed", "enquiry_changed", "payment_changed"]);

  async function changeStatus(id: string, status: BookingStatus) {
    setFeedback(null);
    const res = await fetch(`/api/owner/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Unable to update booking." });
      return;
    }
    setFeedback({ type: "ok", text: `Updated to ${status}. Availability synced live.` });
    loadData();
  }

  async function updateEnquiryStatus(id: string, status: string) {
    await fetch("/api/owner/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    loadData();
  }

  async function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/owner/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hallId: newBooking.hallId,
        customerName: newBooking.customerName,
        customerPhone: newBooking.customerPhone,
        customerEmail: newBooking.customerEmail,
        eventName: newBooking.eventName,
        eventType: newBooking.eventType,
        eventDate: newBooking.eventDate,
        startMinute: Number(newBooking.startHour) * 60,
        endMinute: Number(newBooking.endHour) * 60,
        guestCount: Number(newBooking.guestCount),
        totalAmount: Number(newBooking.totalAmount),
        notes: newBooking.notes,
        status: "Confirmed",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Failed to add booking." });
      return;
    }
    setCreateOpen(false);
    setFeedback({ type: "ok", text: "Manual booking added & synced to calendars." });
    loadData();
  }

  return (
    <OwnerPortalShell
      title="Booking Management"
      subtitle="Approve requests, confirm events, manage enquiries, and inspect full booking audit history."
      actions={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="btn-gold rounded-full px-5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Booking
        </button>
      }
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

      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("bookings")}
            className={`rounded-full px-5 py-2 text-xs font-medium cursor-pointer ${
              tab === "bookings"
                ? "bg-[#C6A15B] text-[#FFFFFF]"
                : "bg-[#FFFFFF] border border-[#E8D8B5] text-[#5C4B3F]"
            }`}
          >
            All Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("enquiries")}
            className={`rounded-full px-5 py-2 text-xs font-medium cursor-pointer ${
              tab === "enquiries"
                ? "bg-[#C6A15B] text-[#FFFFFF]"
                : "bg-[#FFFFFF] border border-[#E8D8B5] text-[#5C4B3F]"
            }`}
          >
            Public Enquiries ({enquiries.length})
          </button>
        </div>

        {tab === "bookings" && (
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#9A7738] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search customer, ref, event..."
                className="rounded-full bg-[#FFFFFF] border border-[#E8D8B5] pl-8 pr-4 py-2 text-xs"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-full bg-[#FFFFFF] border border-[#E8D8B5] px-4 py-2 text-xs"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Temporarily Reserved">Temporarily Reserved</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Rejected">Rejected</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
        </div>
      ) : tab === "bookings" ? (
        <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] overflow-hidden shadow-[0_14px_40px_-24px_rgba(48,37,30,0.16)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="bg-[#FFFDF8] border-b border-[#E8D8B5] text-[10.5px] uppercase tracking-[0.18em] text-[#9A7738]">
                <tr>
                  <th className="py-4 px-5 font-medium">Ref / Event</th>
                  <th className="py-4 px-4 font-medium">Customer</th>
                  <th className="py-4 px-4 font-medium">Hall &amp; Schedule</th>
                  <th className="py-4 px-4 font-medium">Status</th>
                  <th className="py-4 px-4 font-medium">Financials</th>
                  <th className="py-4 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D8B5]/60">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FFFDF8]">
                    <td className="py-4 px-5">
                      <span className="font-mono text-[10.5px] text-[#9A7738]">
                        {b.bookingRef}
                      </span>
                      <p className="font-serif text-base text-[#30251E]">
                        {b.eventName}
                      </p>
                      <p className="text-[11px] text-[#7C6A5C]">{b.guestCount} guests</p>
                    </td>
                    <td className="py-4 px-4 text-xs">
                      <p className="font-medium text-[#30251E]">{b.customerName}</p>
                      <p className="text-[#7C6A5C]">{b.customerPhone}</p>
                    </td>
                    <td className="py-4 px-4 text-xs">
                      <p className="font-medium text-[#30251E]">{b.hallName}</p>
                      <p className="text-[#7C6A5C]">
                        {formatReadableDate(b.eventDate)} · {b.slotLabel}
                      </p>
                    </td>
                    <td className="py-4 px-4 space-y-1">
                      <div><BookingStatusBadge status={b.status} /></div>
                      <div><PaymentStatusBadge status={b.paymentStatus} /></div>
                    </td>
                    <td className="py-4 px-4 text-xs">
                      <p className="font-semibold text-[#30251E]">
                        {formatINR(b.totalAmount)}
                      </p>
                      <p className="text-[#285E45]">Paid: {formatINR(b.paidAmount)}</p>
                      <p className="text-[#7A5C27]">Due: {formatINR(b.pendingAmount)}</p>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {(b.status === "Pending" || b.status === "Temporarily Reserved") && (
                          <>
                            <button
                              type="button"
                              onClick={() => changeStatus(b.id, "Confirmed")}
                              className="rounded-full bg-[#C6A15B] text-[#FFFFFF] px-3 py-1 text-[11px] font-medium cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => changeStatus(b.id, "Rejected")}
                              className="rounded-full bg-[#F4DCE5] text-[#6E3E50] px-3 py-1 text-[11px] font-medium cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {b.status === "Confirmed" && (
                          <>
                            <button
                              type="button"
                              onClick={() => changeStatus(b.id, "Completed")}
                              className="rounded-full bg-[#E8F1EC] text-[#285E45] px-3 py-1 text-[11px] font-medium cursor-pointer"
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              onClick={() => changeStatus(b.id, "Cancelled")}
                              className="rounded-full border border-[#E5C1CE] text-[#6E3E50] px-3 py-1 text-[11px] font-medium cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {enquiries.map((e) => (
            <div
              key={e.id}
              className="rounded-2xl bg-[#FFFFFF] border border-[#E8D8B5] p-6 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#9A7738]">{e.enquiryRef}</span>
                <select
                  value={e.status}
                  onChange={(ev) => updateEnquiryStatus(e.id, ev.target.value)}
                  className="rounded-full bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-1 text-[11px]"
                >
                  <option>New</option>
                  <option>Contacted</option>
                  <option>Converted</option>
                  <option>Closed</option>
                </select>
              </div>
              <h3 className="font-serif text-xl text-[#30251E]">{e.customerName}</h3>
              <p className="text-xs text-[#5C4B3F]">
                {e.phone} · {e.email}
              </p>
              <p className="text-xs text-[#7A5C27]">
                {e.eventType} · {e.eventDate} · {e.guestCount} guests
              </p>
              {e.requirements && (
                <p className="text-xs text-[#7C6A5C] font-light">{e.requirements}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Manual Booking Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1D1510]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateBooking}
            className="w-full max-w-lg rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-7 shadow-2xl space-y-3.5 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-serif text-2xl text-[#30251E]">
              Record Walk-In / Phone Booking
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Hall</label>
                <select
                  value={newBooking.hallId}
                  onChange={(e) => setNewBooking({ ...newBooking, hallId: e.target.value })}
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2"
                >
                  {halls.map((h) => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </div>
              <input
                required
                placeholder="Customer Name"
                value={newBooking.customerName}
                onChange={(e) => setNewBooking({ ...newBooking, customerName: e.target.value })}
                className="rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2"
              />
              <input
                required
                placeholder="Phone"
                value={newBooking.customerPhone}
                onChange={(e) => setNewBooking({ ...newBooking, customerPhone: e.target.value })}
                className="rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={newBooking.customerEmail}
                onChange={(e) => setNewBooking({ ...newBooking, customerEmail: e.target.value })}
                className="sm:col-span-2 rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2"
              />
              <input
                required
                placeholder="Event Name"
                value={newBooking.eventName}
                onChange={(e) => setNewBooking({ ...newBooking, eventName: e.target.value })}
                className="sm:col-span-2 rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2"
              />
              <input
                type="date"
                required
                value={newBooking.eventDate}
                onChange={(e) => setNewBooking({ ...newBooking, eventDate: e.target.value })}
                className="rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2"
              />
              <input
                type="number"
                required
                placeholder="Guests"
                value={newBooking.guestCount}
                onChange={(e) => setNewBooking({ ...newBooking, guestCount: e.target.value })}
                className="rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2"
              />
              <div>
                <label className="text-[11px] text-[#7C6A5C]">Start Hour (0–23)</label>
                <input
                  type="number"
                  min={0}
                  max={22}
                  value={newBooking.startHour}
                  onChange={(e) => setNewBooking({ ...newBooking, startHour: e.target.value })}
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#7C6A5C]">End Hour (1–24)</label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={newBooking.endHour}
                  onChange={(e) => setNewBooking({ ...newBooking, endHour: e.target.value })}
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2"
                />
              </div>
              <input
                type="number"
                required
                placeholder="Total Amount (INR)"
                value={newBooking.totalAmount}
                onChange={(e) => setNewBooking({ ...newBooking, totalAmount: e.target.value })}
                className="sm:col-span-2 rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button type="submit" className="btn-gold flex-1 rounded-full py-2.5 text-xs font-medium cursor-pointer">
                Save Confirmed Booking
              </button>
              <button type="button" onClick={() => setCreateOpen(false)} className="rounded-full border border-[#E8D8B5] px-5 py-2.5 text-xs cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </OwnerPortalShell>
  );
}
