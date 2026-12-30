"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Calendar as CalendarIcon,
  Check,
  MessageCircle,
  ArrowRight,
  Sparkles,
  RotateCcw,
  Ban,
  Building2,
  Users,
  Radio,
  Lock,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/site";
import {
  formatINR,
  formatLongDate,
  todayDateKey,
} from "@/lib/time-utils";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import {
  CALENDAR_STATUS_CLASSES,
  CALENDAR_STATUS_LEGEND,
} from "@/lib/calendar-status-styles";
import type {
  ComputedDaySummary,
  ComputedSlotStatus,
  SafeUser,
} from "@/lib/types";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface HallOption {
  id: string;
  slug: string;
  name: string;
  capacity: number;
  startingPrice: number;
  primaryImage?: string;
}

export interface AvailabilitySelection {
  hallSlug: string;
  hallName: string;
  dateKey: string;
  slot: {
    id: string;
    sessionLabel: string;
    durationLabel: string;
    timing: string;
  };
  estimate: string;
}

interface AvailabilityCalendarProps {
  defaultHallSlug?: string;
  lockHall?: boolean;
  onProceed?: (selection: AvailabilitySelection) => void;
  title?: string;
  subtitle?: string;
  className?: string;
}

export function AvailabilityCalendar({
  defaultHallSlug,
  lockHall = false,
  onProceed,
  title = "Check Hall Availability",
  subtitle = "Live-synchronized schedule showing real-time hall availability across all booking sessions.",
  className = "",
}: AvailabilityCalendarProps) {
  const router = useRouter();
  const [halls, setHalls] = useState<HallOption[]>([]);
  const [selectedHallSlug, setSelectedHallSlug] = useState(
    defaultHallSlug || "grand-palace-hall"
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [holdMinutes, setHoldMinutes] = useState(20);

  const [todayKey] = useState(() => todayDateKey());
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(() => todayDateKey());
  const [daysMap, setDaysMap] = useState<Record<string, ComputedDaySummary>>({});
  const [loadingMonth, setLoadingMonth] = useState(true);
  const [currentUser, setCurrentUser] = useState<SafeUser | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>("");

  // Quick booking modal state for authenticated customers
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [eventName, setEventName] = useState("");
  const [eventType, setEventType] = useState("Wedding");
  const [guestCount, setGuestCount] = useState("400");
  const [bookingNotes, setBookingNotes] = useState("");
  const [bookingMode, setBookingMode] = useState<"hold" | "request">("hold");
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<{
    bookingRef: string;
    status: string;
    holdExpiresAt: string | null;
  } | null>(null);

  useEffect(() => {
    fetch("/api/halls")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.halls) && d.halls.length > 0) {
          setHalls(d.halls);
          if (defaultHallSlug && d.halls.some((h: HallOption) => h.slug === defaultHallSlug)) {
            setSelectedHallSlug(defaultHallSlug);
          } else if (!defaultHallSlug) {
            setSelectedHallSlug(d.halls[0].slug);
          }
        }
        if (d.settings?.holdDurationMinutes) {
          setHoldMinutes(d.settings.holdDurationMinutes);
        }
      })
      .catch(() => {});

    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setCurrentUser(d.user ?? null))
      .catch(() => {});
  }, [defaultHallSlug]);

  const loadMonth = useCallback(
    async (slug: string, year: number, monthZero: number, silent = false) => {
      if (!silent) setLoadingMonth(true);
      try {
        const res = await fetch(
          `/api/availability?hallSlug=${encodeURIComponent(slug)}&year=${year}&month=${monthZero + 1}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = await res.json();
        setDaysMap(data.days || {});
        if (data.holdDurationMinutes) setHoldMinutes(data.holdDurationMinutes);
        setLastSyncedAt(
          new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
      } finally {
        if (!silent) setLoadingMonth(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    fetch(
      `/api/availability?hallSlug=${encodeURIComponent(selectedHallSlug)}&year=${viewYear}&month=${viewMonth + 1}`,
      { cache: "no-store" }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setDaysMap(data.days || {});
        if (data.holdDurationMinutes) setHoldMinutes(data.holdDurationMinutes);
        setLastSyncedAt(
          new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
      })
      .finally(() => {
        if (active) setLoadingMonth(false);
      });
    return () => {
      active = false;
    };
  }, [selectedHallSlug, viewYear, viewMonth]);

  // Live SSE synchronization between Customer Calendar & Owner Calendar!
  useRealtimeSync(
    () => {
      loadMonth(selectedHallSlug, viewYear, viewMonth, true);
    },
    [
      "availability_changed",
      "booking_changed",
      "blocked_date_changed",
      "slot_changed",
      "hall_changed",
      "cancellation_changed",
    ]
  );

  const currentHall = useMemo(
    () =>
      halls.find((h) => h.slug === selectedHallSlug) ?? {
        id: `hall-${selectedHallSlug}`,
        slug: selectedHallSlug,
        name: selectedHallSlug
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" "),
        capacity: 1000,
        startingPrice: 50000,
      },
    [halls, selectedHallSlug]
  );

  const monthHeading = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  }, [viewYear, viewMonth]);

  const monthGrid = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<
      | { empty: true; key: string }
      | { empty: false; key: string; day: number; info: ComputedDaySummary | undefined }
    > = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ empty: true, key: `e-${viewYear}-${viewMonth}-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(
        d
      ).padStart(2, "0")}`;
      cells.push({ empty: false, key, day: d, info: daysMap[key] });
    }
    return cells;
  }, [viewYear, viewMonth, daysMap]);

  const selectedDayInfo = daysMap[selectedDateKey];
  const rawSlot: ComputedSlotStatus | null =
    selectedDayInfo?.slots.find((s) => s.id === selectedSlotId) ?? null;
  const selectedSlot: ComputedSlotStatus | null =
    rawSlot && rawSlot.isAvailable ? rawSlot : null;

  const currentNowYear = Number(todayKey.slice(0, 4));
  const currentNowMonth = Number(todayKey.slice(5, 7)) - 1;
  const canGoPrev =
    viewYear > currentNowYear ||
    (viewYear === currentNowYear && viewMonth > currentNowMonth);
  const canGoNext =
    (viewYear - currentNowYear) * 12 + (viewMonth - currentNowMonth) < 14;

  function goPrevMonth() {
    if (!canGoPrev) return;
    setDirection(-1);
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goNextMonth() {
    if (!canGoNext) return;
    setDirection(1);
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlot) return;
    setBookingError(null);
    setSubmittingBooking(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hallId: currentHall.id,
          slotId: selectedSlot.id,
          eventDate: selectedDateKey,
          eventName,
          eventType,
          guestCount: Number(guestCount),
          notes: bookingNotes,
          mode: bookingMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Unable to complete booking.");
        return;
      }
      setBookingSuccess({
        bookingRef: data.booking.bookingRef,
        status: data.booking.status,
        holdExpiresAt: data.booking.holdExpiresAt,
      });
      setSelectedSlotId(null);
      await loadMonth(selectedHallSlug, viewYear, viewMonth, true);
    } catch {
      setBookingError("Network error while creating booking.");
    } finally {
      setSubmittingBooking(false);
    }
  }

  const estimateLabel = selectedSlot ? formatINR(selectedSlot.price) : null;

  const enquiryHref = useMemo(() => {
    const params = new URLSearchParams({ hall: currentHall.slug });
    if (selectedDateKey) params.set("date", selectedDateKey);
    if (selectedSlot) {
      params.set(
        "slot",
        `${selectedSlot.name} (${selectedSlot.durationLabel}, ${selectedSlot.timingLabel})`
      );
    }
    return `/contact?${params.toString()}#enquiry`;
  }, [currentHall.slug, selectedDateKey, selectedSlot]);

  const whatsappUrl = useMemo(() => {
    const lines = [
      "Hello Grand Moments Function Halls!",
      "I would like to enquire about availability:",
      `• Venue: ${currentHall.name}`,
      `• Date: ${formatLongDate(selectedDateKey)}`,
      selectedSlot
        ? `• Session: ${selectedSlot.name} (${selectedSlot.timingLabel})`
        : "",
      estimateLabel ? `• Session Price: ${estimateLabel}` : "",
    ].filter(Boolean);
    return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  }, [currentHall.name, selectedDateKey, selectedSlot, estimateLabel]);

  return (
    <div className={`w-full ${className}`}>
      {/* Venue Selector & Live Sync Status */}
      {!lockHall && (
        <div className="mb-8 rounded-[1.5rem] bg-[#FFFFFF] border border-[#E8D8B5] p-4 sm:p-5 shadow-[0_12px_36px_-22px_rgba(48,37,30,0.14)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#FFFDF8] border border-[#E8D8B5] flex items-center justify-center text-[#C6A15B] shrink-0">
                <Building2 className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.24em] text-[#9A7738] font-medium flex items-center gap-2">
                  Select Function Hall
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F0DF] px-2 py-0.5 text-[9.5px] text-[#7A5C27] tracking-wider">
                    <Radio className="w-2.5 h-2.5 text-[#1F7A53]" />
                    Live Sync{lastSyncedAt ? ` · ${lastSyncedAt}` : ""}
                  </span>
                </p>
                <p className="font-serif text-lg text-[#30251E] leading-tight">
                  {currentHall.name}
                  <span className="ml-2 text-xs font-sans font-normal text-[#7C6A5C]">
                    · {currentHall.capacity.toLocaleString("en-IN")} Guests
                  </span>
                </p>
              </div>
            </div>

            <select
              aria-label="Choose Function Hall"
              value={selectedHallSlug}
              onChange={(e) => {
                setSelectedHallSlug(e.target.value);
                setSelectedSlotId(null);
              }}
              className="w-full md:w-auto min-w-[260px] rounded-full bg-[#FFFDF8] border border-[#E8D8B5] px-5 py-2.5 text-sm text-[#30251E] focus:outline-none focus:ring-2 focus:ring-[#C6A15B]/45 cursor-pointer"
            >
              {halls.map((h) => (
                <option key={h.id} value={h.slug}>
                  {h.name} — {h.capacity.toLocaleString("en-IN")} Guests
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Split Grid: Calendar Left | Time Slots Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* LEFT: Pure White Luxury Calendar Card */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex-1 rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-9 shadow-[0_22px_60px_-28px_rgba(48,37,30,0.16)] flex flex-col">
            <div className="text-center mb-6">
              <p className="text-[10.5px] uppercase tracking-[0.28em] text-[#9A7738] font-medium mb-1.5">
                Live Availability Calendar
              </p>
              <h3 className="font-serif text-2xl sm:text-[1.9rem] font-medium text-[#30251E]">
                {title}
              </h3>
              <p className="mt-1.5 text-xs sm:text-[13px] text-[#7C6A5C] font-light max-w-sm mx-auto leading-relaxed">
                {subtitle}
              </p>
            </div>

            <div className="h-px w-full bg-gradient-to-r from-transparent via-[#E8D8B5] to-transparent mb-6" />

            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-6 px-1">
              <button
                type="button"
                onClick={goPrevMonth}
                disabled={!canGoPrev}
                aria-label="Previous month"
                className="w-10 h-10 rounded-full border border-[#E8D8B5] bg-[#FFFDF8] flex items-center justify-center text-[#9A7738] hover:bg-[#C6A15B] hover:border-[#C6A15B] hover:text-[#FFFFFF] transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <AnimatePresence mode="wait" initial={false}>
                <motion.h4
                  key={monthHeading}
                  initial={{ opacity: 0, y: direction * 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: direction * -6 }}
                  transition={{ duration: 0.22, ease: LUXURY_EASE }}
                  className="font-serif text-xl sm:text-2xl font-medium text-[#30251E]"
                >
                  {monthHeading}
                </motion.h4>
              </AnimatePresence>

              <button
                type="button"
                onClick={goNextMonth}
                disabled={!canGoNext}
                aria-label="Next month"
                className="w-10 h-10 rounded-full border border-[#E8D8B5] bg-[#FFFDF8] flex items-center justify-center text-[#9A7738] hover:bg-[#C6A15B] hover:border-[#C6A15B] hover:text-[#FFFFFF] transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-2 mb-3 text-center">
              {WEEKDAYS.map((wd) => (
                <div
                  key={wd}
                  className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#A28144] py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Date Grid */}
            <div className="relative flex-1 min-h-[280px] sm:min-h-[320px]">
              {loadingMonth && (
                <div className="absolute inset-0 z-10 bg-[#FFFFFF]/65 backdrop-blur-[1px] flex items-center justify-center rounded-2xl">
                  <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
                </div>
              )}

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${selectedHallSlug}-${viewYear}-${viewMonth}`}
                  initial={{ opacity: 0, x: direction * 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -16 }}
                  transition={{ duration: 0.24, ease: LUXURY_EASE }}
                  className="grid grid-cols-7 gap-2 sm:gap-2.5"
                  role="grid"
                >
                  {monthGrid.map((cell) => {
                    if (cell.empty) return <div key={cell.key} aria-hidden="true" />;

                    const status = cell.info?.status ?? "available";
                    const isSelected = selectedDateKey === cell.key;
                    const isToday = cell.key === todayKey;
                    const isBooked = status === "booked";
                    const isBlocked = status === "blocked";
                    const isPartial = status === "partial";
                    const isInteractive = !isBlocked;

                    // Shared metallic color system:
                    // Gold metallic (#E8D19A / #FFF2CE / #C6A15B): Completely booked
                    // Rose gold pink metallic (#E9B7C5 / #FFE5EC / #D99AAE): Partially booked
                    // Shiny silver (#C9CDD2 / #F5F6F8 / #AEB4BC): Empty / fully available
                    // Light grey (#ECECEC): Unavailable / closed / past / owner-blocked
                    const cellClasses = isBlocked
                      ? `${CALENDAR_STATUS_CLASSES.blocked} cursor-not-allowed`
                      : `${CALENDAR_STATUS_CLASSES[status]} cursor-pointer`;

                    return (
                      <button
                        key={cell.key}
                        type="button"
                        disabled={!isInteractive}
                        aria-pressed={isSelected}
                        aria-label={`${formatLongDate(cell.key)} — ${
                          isBooked
                            ? "Fully booked"
                            : isBlocked
                            ? cell.info?.blockedReason || "Unavailable"
                            : isPartial
                            ? `Partially booked (${cell.info?.availableCount} sessions open)`
                            : "Completely available"
                        }`}
                        title={
                          isBlocked
                            ? cell.info?.blockedReason || "Unavailable / Blocked"
                            : isBooked
                            ? "Fully booked"
                            : isPartial
                            ? `Partially booked · ${cell.info?.availableCount} of ${cell.info?.totalSlots} open`
                            : "Completely available"
                        }
                        onClick={() => {
                          setSelectedDateKey(cell.key);
                          setSelectedSlotId(null);
                          setBookingSuccess(null);
                        }}
                        className={`relative customer-cal-date-circle text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#30251E] focus-visible:ring-offset-2 ${cellClasses} ${
                          isSelected
                            ? "ring-2 ring-[#30251E] ring-offset-2 ring-offset-[#FFFFFF] scale-[1.03]"
                            : isInteractive
                            ? "hover:scale-[1.03]"
                            : ""
                        }`}
                      >
                        <span className="leading-none">{cell.day}</span>
                        {isBlocked && cell.info?.blockType === "Holiday" && (
                          <span
                            className="mt-1 w-1.5 h-1.5 rounded-full bg-[#7A5C27]/75"
                            title={cell.info.blockedReason || "Holiday"}
                            aria-hidden="true"
                          />
                        )}
                        {isToday && !(isBlocked && cell.info?.blockType === "Holiday") && (
                          <span
                            className="mt-1 w-1.5 h-1.5 rounded-full bg-[#30251E]"
                            title="Today"
                          />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Shared Metallic Color Legend */}
            <div className="mt-6 pt-5 border-t border-[#E8D8B5]/80">
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-[#5C4B3F]">
                {CALENDAR_STATUS_LEGEND.map((item) => (
                  <span key={item.key} className="inline-flex items-center gap-1.5">
                    <span className={`w-3.5 h-3.5 rounded-full ${item.className}`} />
                    {item.label}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-center font-serif italic text-[11.5px] text-[#7C6A5C]">
                Dates update live from the shared reservation engine. Ringed date is selected; dot marks today.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT: Session Slots Panel */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex-1 rounded-[2rem] bg-[#FFFDF8] border border-[#E8D8B5] p-6 sm:p-9 shadow-[0_22px_60px_-28px_rgba(48,37,30,0.14)] flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5 pb-4 border-b border-[#E8D8B5]/80">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.26em] text-[#9A7738] font-medium flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5 text-[#C6A15B]" />
                  {currentHall.name}
                </p>
                <h4 className="font-serif text-xl sm:text-2xl font-medium text-[#30251E] mt-1">
                  {formatLongDate(selectedDateKey)}
                </h4>
              </div>

              {selectedDayInfo && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-medium shrink-0 self-start ${
                    CALENDAR_STATUS_CLASSES[selectedDayInfo.status]
                  }`}
                >
                  {selectedDayInfo.status === "available"
                    ? "All Sessions Open"
                    : selectedDayInfo.status === "partial"
                    ? `${selectedDayInfo.availableCount} of ${selectedDayInfo.totalSlots} Open`
                    : selectedDayInfo.status === "booked"
                    ? "Fully Booked"
                    : selectedDayInfo.blockType || "Unavailable"}
                </span>
              )}
            </div>

            {selectedDayInfo?.blockedReason && (
              <div className="mb-4 rounded-2xl bg-[#ECECEC] border border-[#DFDFDF] px-4 py-3 text-xs text-[#55524E] flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0" />
                <span>
                  {selectedDayInfo.blockType
                    ? `${selectedDayInfo.blockType}: `
                    : ""}
                  {selectedDayInfo.blockedReason}
                </span>
              </div>
            )}

            <div className="space-y-2.5 flex-1">
              {(selectedDayInfo?.slots ?? []).map((slot) => {
                const isBooked = !slot.isAvailable;
                const isSelected = !isBooked && selectedSlotId === slot.id;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={isBooked}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSlotId(isSelected ? null : slot.id)}
                    className={`w-full text-left rounded-2xl px-4 py-3.5 border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] ${
                      isBooked
                        ? "bg-[#F2F1EE] border-[#E2DFDA] text-[#9A958F] cursor-not-allowed"
                        : isSelected
                        ? "bg-[#C6A15B] border-[#B08A42] text-[#FFFFFF] shadow-[0_12px_26px_-12px_rgba(154,119,56,0.7)] cursor-pointer"
                        : "bg-[#FFFFFF] border-[#C6A15B]/50 text-[#30251E] hover:bg-[#F7F0DF]/65 hover:border-[#C6A15B] cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`font-serif text-[1.05rem] font-medium ${
                              isBooked ? "line-through text-[#8E8983]" : ""
                            }`}
                          >
                            {slot.name}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] font-medium ${
                              isBooked
                                ? "bg-[#E5E3DF] text-[#8E8983]"
                                : isSelected
                                ? "bg-[#FFFFFF]/20 text-[#FFFFFF]"
                                : "bg-[#F7F0DF] text-[#7A5C27]"
                            }`}
                          >
                            {slot.durationLabel}
                          </span>
                        </div>
                        <p
                          className={`mt-0.5 text-xs flex items-center gap-1 ${
                            isBooked
                              ? "text-[#9A958F]"
                              : isSelected
                              ? "text-[#FFF9F0]"
                              : "text-[#9A7738]"
                          }`}
                        >
                          <Clock className="w-3 h-3 shrink-0" />
                          {slot.timingLabel}
                        </p>
                      </div>

                      <div className="text-right shrink-0 flex items-center gap-2.5">
                        {isBooked ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E5E3DF] px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[#75716B] font-medium">
                            <Ban className="w-3 h-3" />
                            {slot.conflictReason || "Booked"}
                          </span>
                        ) : (
                          <>
                            <span
                              className={`font-serif text-base font-semibold ${
                                isSelected ? "text-[#FFFFFF]" : "text-[#7A5C27]"
                              }`}
                            >
                              {formatINR(slot.price)}
                            </span>
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                                isSelected
                                  ? "bg-[#FFFFFF] border-[#FFFFFF] text-[#C6A15B]"
                                  : "border-[#C6A15B]/55 text-transparent"
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-[11px] text-[#7C6A5C] text-right">
              Overlapping sessions (e.g., Full Day 9 AM–10 PM) block conflicting slots automatically.
            </p>
          </div>
        </div>
      </div>

      {/* Booking Confirmation Success Banner */}
      <AnimatePresence>
        {bookingSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 rounded-2xl bg-[#E8F1EC] border border-[#BBD6C7] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#285E45] shrink-0 mt-0.5" />
              <div className="text-sm text-[#1E4634]">
                <p className="font-medium">
                  {bookingSuccess.status} · Ref {bookingSuccess.bookingRef}
                </p>
                <p className="text-xs mt-0.5">
                  The Owner Calendar and Customer Calendar have updated in real time.
                  {bookingSuccess.holdExpiresAt &&
                    ` Temporary hold expires at ${new Date(
                      bookingSuccess.holdExpiresAt
                    ).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}.`}
                </p>
              </div>
            </div>
            <Link
              href="/my-bookings"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#285E45] text-[#FFFFFF] px-5 py-2.5 text-xs font-medium shrink-0"
            >
              View My Bookings
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BELOW: Premium Booking Summary Card */}
      <div className="mt-7 rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] overflow-hidden shadow-[0_24px_65px_-28px_rgba(48,37,30,0.18)]">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#F7F0DF] via-[#C6A15B] to-[#F7F0DF]" />
        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F0DF] border border-[#E8D8B5] px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[#7A5C27] font-medium">
                <Sparkles className="w-3 h-3 text-[#C6A15B]" />
                Reservation Summary
              </span>
              {selectedSlot && (
                <button
                  type="button"
                  onClick={() => setSelectedSlotId(null)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#9A7738] hover:text-[#30251E] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear Selection
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#9A7738] font-medium">
                  Function Hall
                </p>
                <p className="font-serif text-lg text-[#30251E] mt-0.5 leading-snug">
                  {currentHall.name}
                </p>
                <p className="text-[11px] text-[#7C6A5C] flex items-center gap-1 mt-0.5">
                  <Users className="w-3 h-3 text-[#C6A15B]" />
                  {currentHall.capacity.toLocaleString("en-IN")} Guests
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#9A7738] font-medium">
                  Selected Date
                </p>
                <p className="font-serif text-lg text-[#30251E] mt-0.5 leading-snug">
                  {formatLongDate(selectedDateKey)}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#9A7738] font-medium">
                  Session &amp; Time
                </p>
                {selectedSlot ? (
                  <>
                    <p className="font-serif text-lg text-[#30251E] mt-0.5 leading-snug">
                      {selectedSlot.name}
                    </p>
                    <p className="text-[11px] text-[#7C6A5C] mt-0.5">
                      {selectedSlot.timingLabel}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-[#7C6A5C] italic mt-1">
                    Choose an open slot above
                  </p>
                )}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#9A7738] font-medium">
                  Session Price
                </p>
                <p className="font-serif text-2xl font-semibold text-[#7A5C27] mt-0.5 leading-none">
                  {estimateLabel || formatINR(currentHall.startingPrice)}
                </p>
                <p className="text-[10.5px] text-[#7C6A5C] mt-1">
                  {estimateLabel ? "Selected slot rate" : "Hall starting tariff"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0 lg:min-w-[240px]">
            {selectedSlot ? (
              currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    setBookingError(null);
                    setBookingModalOpen(true);
                  }}
                  className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium cursor-pointer"
                >
                  Hold / Book This Session
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/login?next=${encodeURIComponent(
                        `/availability?hall=${currentHall.slug}`
                      )}`
                    )
                  }
                  className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium cursor-pointer"
                >
                  Sign In to Reserve Slot
                  <ArrowRight className="w-4 h-4" />
                </button>
              )
            ) : null}

            {onProceed && selectedSlot ? (
              <button
                type="button"
                onClick={() =>
                  onProceed({
                    hallSlug: currentHall.slug,
                    hallName: currentHall.name,
                    dateKey: selectedDateKey,
                    slot: {
                      id: selectedSlot.id,
                      sessionLabel: selectedSlot.name,
                      durationLabel: selectedSlot.durationLabel,
                      timing: selectedSlot.timingLabel,
                    },
                    estimate: estimateLabel || formatINR(currentHall.startingPrice),
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C6A15B]/55 bg-[#FFFDF8] text-[#30251E] px-6 py-2.5 text-xs font-medium hover:bg-[#F7F0DF] cursor-pointer"
              >
                Use in Enquiry Form
              </button>
            ) : (
              <Link
                href={enquiryHref}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C6A15B]/55 bg-[#FFFDF8] text-[#30251E] px-6 py-2.5 text-xs font-medium hover:bg-[#F7F0DF]"
              >
                Send Enquiry Instead
              </Link>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E8D8B5] bg-[#FFFFFF] text-[#30251E] px-6 py-2.5 text-xs font-medium hover:bg-[#F7F0DF]"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#1F7A53]" />
              WhatsApp Desk
            </a>
          </div>
        </div>
      </div>

      {/* Authenticated Transactional Booking Modal */}
      <AnimatePresence>
        {bookingModalOpen && selectedSlot && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#1D1510]/65 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setBookingModalOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleConfirmBooking}
              className="w-full max-w-lg rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-7 shadow-2xl space-y-4"
            >
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.26em] text-[#9A7738] font-medium">
                  Transactional Booking
                </p>
                <h3 className="font-serif text-2xl text-[#30251E] mt-1">
                  {currentHall.name}
                </h3>
                <p className="text-xs text-[#7C6A5C] mt-0.5">
                  {formatLongDate(selectedDateKey)} · {selectedSlot.name} ({selectedSlot.timingLabel}) ·{" "}
                  <strong className="text-[#7A5C27]">{formatINR(selectedSlot.price)}</strong>
                </p>
              </div>

              {bookingError && (
                <div className="rounded-xl bg-[#F4DCE5] border border-[#E5C1CE] p-3 text-xs text-[#6E3E50] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {bookingError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#30251E] mb-1">
                    Event Name *
                  </label>
                  <input
                    required
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="e.g., Priya & Arjun Engagement"
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C6A15B]/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#30251E] mb-1">
                    Event Type *
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
                  >
                    <option>Wedding</option>
                    <option>Wedding Reception</option>
                    <option>Engagement Ceremony</option>
                    <option>Birthday Celebration</option>
                    <option>Anniversary Celebration</option>
                    <option>Naming Ceremony</option>
                    <option>Corporate Event</option>
                    <option>Family Function</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#30251E] mb-1">
                    Guest Count *
                  </label>
                  <input
                    type="number"
                    required
                    min={10}
                    max={currentHall.capacity * 2}
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setBookingMode("hold")}
                  className={`rounded-xl p-3 text-left border text-xs transition-colors cursor-pointer ${
                    bookingMode === "hold"
                      ? "bg-[#F7F0DF] border-[#C6A15B] text-[#30251E]"
                      : "bg-[#FFFFFF] border-[#E8D8B5] text-[#7C6A5C]"
                  }`}
                >
                  <span className="font-semibold block">Temporary Hold</span>
                  <span className="text-[11px]">Auto-expires in {holdMinutes} mins</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBookingMode("request")}
                  className={`rounded-xl p-3 text-left border text-xs transition-colors cursor-pointer ${
                    bookingMode === "request"
                      ? "bg-[#F7F0DF] border-[#C6A15B] text-[#30251E]"
                      : "bg-[#FFFFFF] border-[#E8D8B5] text-[#7C6A5C]"
                  }`}
                >
                  <span className="font-semibold block">Submit Request</span>
                  <span className="text-[11px]">Awaits owner approval</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#30251E] mb-1">
                  Special Notes
                </label>
                <textarea
                  rows={2}
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder="Catering preferences, decor style, or timing notes..."
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-2 text-sm resize-none"
                />
              </div>

              <p className="text-[11px] text-[#7C6A5C]">
                Status will be saved as <strong>Unpaid</strong> until advance payment is verified or recorded by the venue owner.
              </p>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={submittingBooking}
                  className="btn-gold flex-1 rounded-full py-3 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submittingBooking ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  {bookingMode === "hold"
                    ? "Reserve Temporarily"
                    : "Submit Booking Request"}
                </button>
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(false)}
                  className="rounded-full border border-[#E8D8B5] px-5 py-3 text-xs font-medium text-[#5C4B3F] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
