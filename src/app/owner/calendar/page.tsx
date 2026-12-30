"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Lock,
  Trash2,
  Pencil,
  X,
  Phone,
  Users,
  Clock,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { OwnerPortalShell } from "@/components/OwnerPortalShell";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/PortalBadges";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import {
  CALENDAR_STATUS_CLASSES,
  CALENDAR_STATUS_LEGEND,
} from "@/lib/calendar-status-styles";
import {
  addDaysKey,
  formatINR,
  formatLongDate,
  formatReadableDate,
  todayDateKey,
} from "@/lib/time-utils";
import type {
  BlockedDateRecord,
  BookingStatus,
  EnrichedBooking,
  FunctionHallRecord,
} from "@/lib/types";

type CalendarView = "daily" | "weekly" | "monthly";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function OwnerCalendarPage() {
  const [view, setView] = useState<CalendarView>("monthly");
  const [halls, setHalls] = useState<FunctionHallRecord[]>([]);
  const [bookings, setBookings] = useState<EnrichedBooking[]>([]);
  const [blockedDates, setBlockedDates] = useState<
    (BlockedDateRecord & { hallName: string })[]
  >([]);
  const [loading, setLoading] = useState(true);

  const [hallFilter, setHallFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [focusDate, setFocusDate] = useState(() => todayDateKey());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());

  const [selectedBooking, setSelectedBooking] = useState<EnrichedBooking | null>(
    null
  );
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockHallId, setBlockHallId] = useState("");
  const [blockDateKey, setBlockDateKey] = useState(() => todayDateKey());
  const [blockReason, setBlockReason] = useState("");
  const [blockType, setBlockType] = useState<
    "Holiday" | "Maintenance" | "Owner Reserved"
  >("Holiday");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    const params = new URLSearchParams();
    if (hallFilter !== "all") params.set("hallId", hallFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search.trim()) params.set("q", search.trim());

    try {
      const res = await fetch(`/api/owner/calendar?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setHalls(data.halls || []);
      setBookings(data.bookings || []);
      setBlockedDates(data.blockedDates || []);
      if (!blockHallId && data.halls?.[0]?.id) {
        setBlockHallId(data.halls[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [hallFilter, statusFilter, search, blockHallId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(loadData);

  function jumpToToday() {
    const t = todayDateKey();
    const now = new Date();
    setFocusDate(t);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setView("daily");
  }

  async function updateBookingStatus(id: string, status: BookingStatus) {
    setFeedback(null);
    const res = await fetch(`/api/owner/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Update failed." });
      return;
    }
    setFeedback({
      type: "ok",
      text: `Booking marked as ${status}. Customer calendar synced live.`,
    });
    setSelectedBooking(data.booking);
    loadData();
  }

  async function handleBlockDate(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/owner/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hallId: blockHallId,
        dateKey: blockDateKey,
        reason: blockReason,
        blockType,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Could not block date." });
      return;
    }
    setBlockModalOpen(false);
    setBlockReason("");
    setFeedback({
      type: "ok",
      text: "Date blocked. Customer Calendar updated to Light Grey immediately.",
    });
    loadData();
  }

  async function handleUnblock(id: string) {
    await fetch(`/api/owner/blocked-dates?id=${id}`, { method: "DELETE" });
    setFeedback({
      type: "ok",
      text: "Date unblocked and reopened on Customer Calendar.",
    });
    loadData();
  }

  const dailyBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.eventDate === focusDate)
        .sort((a, b) => a.startMinute - b.startMinute),
    [bookings, focusDate]
  );

  const weekDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDaysKey(focusDate, i)),
    [focusDate]
  );

  const monthCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list: Array<{ empty: true; key: string } | { empty: false; key: string; day: number }> = [];
    for (let i = 0; i < firstDay; i++) list.push({ empty: true, key: `em-${i}` });
    for (let d = 1; d <= totalDays; d++) {
      list.push({
        empty: false,
        key: `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
        day: d,
      });
    }
    return list;
  }, [viewYear, viewMonth]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <OwnerPortalShell
      title="Owner Reservation Calendar"
      subtitle="Daily, weekly, and monthly event command center synced live with the Customer Calendar."
      actions={
        <>
          <button
            type="button"
            onClick={jumpToToday}
            className="rounded-full border border-[#C6A15B] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#7A5C27] hover:bg-[#F7F0DF] cursor-pointer"
          >
            TODAY
          </button>
          <button
            type="button"
            onClick={() => setBlockModalOpen(true)}
            className="btn-gold rounded-full px-4 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Block Date
          </button>
        </>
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

      {/* Toolbar: Views + Filters */}
      <div className="mb-6 rounded-[1.5rem] bg-[#FFFFFF] border border-[#E8D8B5] p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 shadow-[0_12px_32px_-24px_rgba(48,37,30,0.16)]">
        <div className="flex flex-wrap items-center gap-2">
          {(["daily", "weekly", "monthly"] as CalendarView[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`rounded-full px-4 py-2 text-xs font-medium capitalize transition-colors cursor-pointer ${
                view === v
                  ? "bg-[#C6A15B] text-[#FFFFFF]"
                  : "bg-[#FFFDF8] border border-[#E8D8B5] text-[#5C4B3F] hover:text-[#30251E]"
              }`}
            >
              {v}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#9A7738] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer or event..."
              className="rounded-full bg-[#FFFDF8] border border-[#E8D8B5] pl-8 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#C6A15B]/45"
            />
          </div>

          <select
            value={hallFilter}
            onChange={(e) => setHallFilter(e.target.value)}
            className="rounded-full bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-2 text-xs text-[#30251E]"
          >
            <option value="all">All Function Halls</option>
            {halls.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-2 text-xs text-[#30251E]"
          >
            <option value="all">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Pending">Pending</option>
            <option value="Temporarily Reserved">Temporarily Reserved</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* DAILY VIEW */}
          {view === "daily" && (
            <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-8 shadow-[0_18px_50px_-28px_rgba(48,37,30,0.14)]">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E8D8B5]/80">
                <button
                  type="button"
                  onClick={() => setFocusDate((d) => addDaysKey(d, -1))}
                  className="w-9 h-9 rounded-full border border-[#E8D8B5] flex items-center justify-center text-[#9A7738] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="text-center">
                  <p className="text-[10px] uppercase tracking-[0.26em] text-[#9A7738]">
                    Chronological Day Schedule
                  </p>
                  <h2 className="font-serif text-2xl text-[#30251E]">
                    {formatLongDate(focusDate)}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setFocusDate((d) => addDaysKey(d, 1))}
                  className="w-9 h-9 rounded-full border border-[#E8D8B5] flex items-center justify-center text-[#9A7738] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {dailyBookings.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#7C6A5C]">
                  No events scheduled for this day.
                </p>
              ) : (
                <div className="space-y-4">
                  {dailyBookings.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedBooking(ev)}
                      className="w-full text-left rounded-2xl bg-[#FFFDF8] border border-[#E8D8B5] p-5 hover:border-[#C6A15B] transition-colors cursor-pointer"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] text-[#9A7738]">
                              {ev.bookingRef}
                            </span>
                            <BookingStatusBadge status={ev.status} />
                            <PaymentStatusBadge status={ev.paymentStatus} />
                          </div>
                          <h3 className="font-serif text-xl text-[#30251E]">
                            {ev.eventName}
                          </h3>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5C4B3F]">
                            <span>{ev.hallName}</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#C6A15B]" />
                              {ev.slotLabel}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-3 h-3 text-[#C6A15B]" />
                              {ev.guestCount} guests
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3 h-3 text-[#C6A15B]" />
                              {ev.customerName} · {ev.customerPhone}
                            </span>
                          </div>
                        </div>
                        <div className="text-left lg:text-right text-xs space-y-0.5 shrink-0">
                          <p className="font-serif text-xl font-semibold text-[#30251E]">
                            {formatINR(ev.totalAmount)}
                          </p>
                          <p className="text-[#285E45]">Paid: {formatINR(ev.paidAmount)}</p>
                          <p className="text-[#7A5C27]">
                            Pending: {formatINR(ev.pendingAmount)}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* WEEKLY VIEW */}
          {view === "weekly" && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-3">
              {weekDates.map((dk) => {
                const dayEvents = bookings
                  .filter((b) => b.eventDate === dk)
                  .sort((a, b) => a.startMinute - b.startMinute);
                const dayBlocks = blockedDates.filter((bl) => bl.dateKey === dk);
                return (
                  <div
                    key={dk}
                    className="rounded-2xl bg-[#FFFFFF] border border-[#E8D8B5] p-3.5 min-h-[260px] flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setFocusDate(dk);
                        setView("daily");
                      }}
                      className="text-left pb-2.5 mb-2.5 border-b border-[#E8D8B5]/80 cursor-pointer"
                    >
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#9A7738]">
                        {formatReadableDate(dk).split(",")[0]}
                      </p>
                      <p className="font-serif text-base text-[#30251E]">
                        {formatReadableDate(dk).split(",")[1]}
                      </p>
                    </button>

                    <div className="space-y-2 flex-1">
                      {dayBlocks.map((bl) => (
                        <div
                          key={bl.id}
                          className="rounded-xl bg-[#ECECEC] px-2.5 py-2 text-[10.5px] text-[#555]"
                        >
                          <p className="font-semibold">{bl.blockType}</p>
                          <p className="truncate">{bl.hallName}</p>
                        </div>
                      ))}
                      {dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelectedBooking(ev)}
                          className="w-full text-left rounded-xl bg-[#F7F0DF] border border-[#E8D8B5] px-2.5 py-2 text-[11px] hover:border-[#C6A15B] cursor-pointer"
                        >
                          <p className="font-medium text-[#30251E] truncate">
                            {ev.eventName}
                          </p>
                          <p className="text-[10px] text-[#7A5C27] truncate">
                            {ev.slotLabel.split("(")[0].trim()}
                          </p>
                          <p className="text-[10px] text-[#5C4B3F] truncate">
                            {ev.hallName}
                          </p>
                        </button>
                      ))}
                      {dayBlocks.length === 0 && dayEvents.length === 0 && (
                        <p className="text-[10.5px] text-[#B3A89C] italic pt-2">
                          Open
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* MONTHLY VIEW */}
          {view === "monthly" && (
            <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-5 sm:p-8 shadow-[0_18px_50px_-28px_rgba(48,37,30,0.14)]">
              <div className="flex items-center justify-between mb-6">
                <button
                  type="button"
                  onClick={() => {
                    if (viewMonth === 0) {
                      setViewYear((y) => y - 1);
                      setViewMonth(11);
                    } else setViewMonth((m) => m - 1);
                  }}
                  className="w-10 h-10 rounded-full border border-[#E8D8B5] bg-[#FFFDF8] flex items-center justify-center text-[#9A7738] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h2 className="font-serif text-2xl text-[#30251E]">
                  {monthLabel}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    if (viewMonth === 11) {
                      setViewYear((y) => y + 1);
                      setViewMonth(0);
                    } else setViewMonth((m) => m + 1);
                  }}
                  className="w-10 h-10 rounded-full border border-[#E8D8B5] bg-[#FFFDF8] flex items-center justify-center text-[#9A7738] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-2 mb-2 text-center text-[11px] uppercase tracking-[0.18em] text-[#9A7738]">
                {WEEKDAYS.map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {monthCells.map((cell) => {
                  if (cell.empty) return <div key={cell.key} />;
                  const evs = bookings.filter((b) => b.eventDate === cell.key);
                  const activeEvs = evs.filter(
                    (b) => b.status !== "Cancelled" && b.status !== "Rejected"
                  );
                  const blks = blockedDates.filter((b) => b.dateKey === cell.key);
                  const isToday = cell.key === todayDateKey();
                  const isPast = cell.key < todayDateKey();

                  const hasFullDay = activeEvs.some(
                    (b) => b.startMinute <= 9 * 60 && b.endMinute >= 22 * 60
                  );
                  const dayStatusClass =
                    isPast || (blks.length > 0 && activeEvs.length === 0)
                      ? CALENDAR_STATUS_CLASSES.blocked
                      : hasFullDay
                      ? CALENDAR_STATUS_CLASSES.booked
                      : activeEvs.length > 0
                      ? CALENDAR_STATUS_CLASSES.partial
                      : CALENDAR_STATUS_CLASSES.available;

                  return (
                    <div
                      key={cell.key}
                      onClick={() => {
                        setFocusDate(cell.key);
                        setView("daily");
                      }}
                      className={`min-h-[82px] sm:min-h-[104px] rounded-2xl p-2 cursor-pointer ${dayStatusClass} ${
                        isToday ? "ring-2 ring-[#30251E] ring-offset-1" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold">
                          {cell.day}
                        </span>
                        {evs.length > 0 && (
                          <span className="rounded-full bg-[#30251E]/85 text-[#FFFFFF] text-[9px] px-1.5 py-0.5 leading-none">
                            {evs.length}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1 hidden sm:block">
                        {blks.slice(0, 1).map((bl) => (
                          <div
                            key={bl.id}
                            className="rounded bg-[#FFFFFF]/80 px-1.5 py-0.5 text-[9.5px] text-[#555] truncate"
                            title={`${bl.blockType}: ${bl.reason}`}
                          >
                            {bl.blockType === "Holiday" ? bl.reason : "Blocked"}
                          </div>
                        ))}
                        {evs.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className={`rounded px-1.5 py-0.5 text-[9.5px] truncate bg-[#FFFFFF]/75 ${
                              ev.status === "Cancelled"
                                ? "text-[#777] line-through"
                                : "text-[#30251E]"
                            }`}
                          >
                            {ev.eventName}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Shared Metallic Color Legend */}
              <div className="mt-6 pt-5 border-t border-[#E8D8B5]/80 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-[#5C4B3F]">
                {CALENDAR_STATUS_LEGEND.map((item) => (
                  <span key={item.key} className="inline-flex items-center gap-1.5">
                    <span className={`w-3.5 h-3.5 rounded-sm ${item.className}`} />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Blocked Dates List */}
          {blockedDates.length > 0 && (
            <div className="rounded-[1.75rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6">
              <h3 className="font-serif text-xl text-[#30251E] mb-4">
                Owner-Blocked Dates &amp; Holidays
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {blockedDates.map((bl) => (
                  <div
                    key={bl.id}
                    className="rounded-xl bg-[#ECECEC]/65 border border-[#DFDFDF] p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#30251E]">
                        {formatReadableDate(bl.dateKey)} · {bl.blockType}
                      </p>
                      <p className="text-[11px] text-[#555]">{bl.hallName}</p>
                      <p className="text-[11px] text-[#777]">{bl.reason}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setBlockHallId(bl.hallId);
                          setBlockDateKey(bl.dateKey);
                          setBlockType(bl.blockType);
                          setBlockReason(bl.reason);
                          setBlockModalOpen(true);
                        }}
                        className="p-2 rounded-full hover:bg-[#FFFFFF] text-[#7A5C27] cursor-pointer"
                        aria-label="Edit holiday or block"
                        title="Edit holiday or block"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUnblock(bl.id)}
                        className="p-2 rounded-full hover:bg-[#FFFFFF] text-[#7A4458] cursor-pointer"
                        aria-label="Remove block"
                        title="Remove holiday or block"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Event Details Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 bg-[#1D1510]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-[#9A7738]">
                  {selectedBooking.bookingRef}
                </p>
                <h3 className="font-serif text-2xl text-[#30251E]">
                  {selectedBooking.eventName}
                </h3>
                <div className="flex gap-2 mt-2">
                  <BookingStatusBadge status={selectedBooking.status} />
                  <PaymentStatusBadge status={selectedBooking.paymentStatus} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="w-8 h-8 rounded-full border border-[#E8D8B5] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FFFDF8] border border-[#E8D8B5] p-4 space-y-2 text-xs text-[#30251E]">
              <p><strong>Hall:</strong> {selectedBooking.hallName}</p>
              <p><strong>Date:</strong> {formatLongDate(selectedBooking.eventDate)}</p>
              <p><strong>Session:</strong> {selectedBooking.slotLabel}</p>
              <p><strong>Guest Count:</strong> {selectedBooking.guestCount}</p>
              <p><strong>Customer:</strong> {selectedBooking.customerName} ({selectedBooking.customerPhone})</p>
              <p><strong>Email:</strong> {selectedBooking.customerEmail}</p>
              <p>
                <strong>Financials:</strong> Total {formatINR(selectedBooking.totalAmount)} · Paid{" "}
                {formatINR(selectedBooking.paidAmount)} · Pending{" "}
                {formatINR(selectedBooking.pendingAmount)}
              </p>
              {selectedBooking.notes && <p><strong>Notes:</strong> {selectedBooking.notes}</p>}
            </div>

            <div className="flex flex-wrap gap-2">
              {selectedBooking.status !== "Confirmed" && selectedBooking.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={() => updateBookingStatus(selectedBooking.id, "Confirmed")}
                  className="btn-gold rounded-full px-4 py-2 text-xs font-medium cursor-pointer"
                >
                  Confirm Booking
                </button>
              )}
              {selectedBooking.status === "Pending" && (
                <button
                  type="button"
                  onClick={() => updateBookingStatus(selectedBooking.id, "Rejected")}
                  className="rounded-full bg-[#F4DCE5] text-[#6E3E50] px-4 py-2 text-xs font-medium cursor-pointer"
                >
                  Reject
                </button>
              )}
              {selectedBooking.status !== "Cancelled" && (
                <button
                  type="button"
                  onClick={() => updateBookingStatus(selectedBooking.id, "Cancelled")}
                  className="rounded-full border border-[#E5C1CE] text-[#6E3E50] px-4 py-2 text-xs font-medium cursor-pointer"
                >
                  Cancel &amp; Reopen Slot
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Block Date Modal */}
      {blockModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1D1510]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setBlockModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleBlockDate}
            className="w-full max-w-md rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-7 shadow-2xl space-y-4"
          >
            <h3 className="font-serif text-2xl text-[#30251E]">
              Block a Venue Date
            </h3>
            <div>
              <label className="block text-xs font-medium mb-1">Hall</label>
              <select
                value={blockHallId}
                onChange={(e) => setBlockHallId(e.target.value)}
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
              >
                {halls.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Date</label>
              <input
                type="date"
                required
                value={blockDateKey}
                onChange={(e) => setBlockDateKey(e.target.value)}
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Block Type</label>
              <select
                value={blockType}
                onChange={(e) =>
                  setBlockType(
                    e.target.value as "Holiday" | "Maintenance" | "Owner Reserved"
                  )
                }
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
              >
                <option value="Holiday">Holiday</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Owner Reserved">Owner Reserved</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Reason</label>
              <input
                required
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="e.g., Festival Holiday / Chandelier Maintenance"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="btn-gold flex-1 rounded-full py-2.5 text-xs font-medium cursor-pointer"
              >
                Block Date Live
              </button>
              <button
                type="button"
                onClick={() => setBlockModalOpen(false)}
                className="rounded-full border border-[#E8D8B5] px-5 py-2.5 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </OwnerPortalShell>
  );
}
