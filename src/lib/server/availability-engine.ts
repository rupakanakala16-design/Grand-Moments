import {
  formatRange,
  intervalsOverlap,
  todayDateKey,
} from "@/lib/time-utils";
import type {
  BookingStatus,
  ComputedDaySummary,
  ComputedSlotStatus,
  GrandMomentsDatabase,
  TimeSlotRecord,
} from "@/lib/types";

const BLOCKING_STATUSES: ReadonlySet<BookingStatus> = new Set([
  "Pending",
  "Temporarily Reserved",
  "Confirmed",
]);

export function getActiveSlotsForHall(
  db: GrandMomentsDatabase,
  hallId: string
): TimeSlotRecord[] {
  const custom = db.hallTimeSlots.filter(
    (s) => s.hallId === hallId && s.isActive
  );
  const source =
    custom.length > 0
      ? custom
      : db.hallTimeSlots.filter((s) => s.hallId === null && s.isActive);
  return [...source].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function computeSlotPrice(
  hallStartingPrice: number,
  slot: TimeSlotRecord
): number {
  if (slot.fixedPrice !== null && slot.fixedPrice >= 0) {
    return Math.round(slot.fixedPrice);
  }
  return Math.round((hallStartingPrice * slot.priceMultiplier) / 500) * 500;
}

export function computeDayAvailability(
  db: GrandMomentsDatabase,
  hallId: string,
  dateKey: string,
  todayKey = todayDateKey()
): ComputedDaySummary {
  const hall = db.functionHalls.find((h) => h.id === hallId);
  const basePrice = hall?.startingPrice ?? 50000;
  const slots = getActiveSlotsForHall(db, hallId);

  // Past date -> unavailable (Light Grey #ECECEC)
  if (dateKey < todayKey) {
    return {
      dateKey,
      status: "blocked",
      availableCount: 0,
      bookedCount: 0,
      totalSlots: slots.length,
      blockedReason: "Past date",
      blockType: null,
      slots: slots.map((s) => ({
        id: s.id,
        name: s.name,
        durationLabel: s.durationLabel,
        startMinute: s.startMinute,
        endMinute: s.endMinute,
        timingLabel: formatRange(s.startMinute, s.endMinute),
        price: computeSlotPrice(basePrice, s),
        isAvailable: false,
        conflictReason: "Date has passed",
        conflictStatus: "Blocked",
      })),
    };
  }

  // Owner-blocked date / Holiday / Maintenance -> Light Grey #ECECEC
  const block = db.blockedDates.find(
    (b) => b.hallId === hallId && b.dateKey === dateKey
  );
  if (block) {
    return {
      dateKey,
      status: "blocked",
      availableCount: 0,
      bookedCount: 0,
      totalSlots: slots.length,
      blockedReason: block.reason,
      blockType: block.blockType,
      slots: slots.map((s) => ({
        id: s.id,
        name: s.name,
        durationLabel: s.durationLabel,
        startMinute: s.startMinute,
        endMinute: s.endMinute,
        timingLabel: formatRange(s.startMinute, s.endMinute),
        price: computeSlotPrice(basePrice, s),
        isAvailable: false,
        conflictReason: `${block.blockType}: ${block.reason}`,
        conflictStatus: "Blocked",
      })),
    };
  }

  // Check active overlapping bookings for this hall & date
  const now = Date.now();
  const activeBookings = db.hallBookings.filter((b) => {
    if (b.hallId !== hallId || b.eventDate !== dateKey) return false;
    if (!BLOCKING_STATUSES.has(b.status)) return false;
    if (
      b.status === "Temporarily Reserved" &&
      b.holdExpiresAt &&
      new Date(b.holdExpiresAt).getTime() <= now
    ) {
      return false;
    }
    return true;
  });

  const computedSlots: ComputedSlotStatus[] = slots.map((s) => {
    const conflict = activeBookings.find((b) =>
      intervalsOverlap(s.startMinute, s.endMinute, b.startMinute, b.endMinute)
    );
    return {
      id: s.id,
      name: s.name,
      durationLabel: s.durationLabel,
      startMinute: s.startMinute,
      endMinute: s.endMinute,
      timingLabel: formatRange(s.startMinute, s.endMinute),
      price: computeSlotPrice(basePrice, s),
      isAvailable: !conflict,
      conflictReason: conflict
        ? conflict.status === "Temporarily Reserved"
          ? "Temporarily held"
          : conflict.status === "Pending"
          ? "Pending approval"
          : "Booked"
        : null,
      conflictStatus: conflict ? conflict.status : null,
    };
  });

  const availableCount = computedSlots.filter((s) => s.isAvailable).length;
  const bookedCount = computedSlots.length - availableCount;

  // Color system status mapping:
  // 'available' -> GOLD (#C6A15B)
  // 'partial'   -> SILVER (#C7C9CC)
  // 'booked'    -> LIGHT PINK (#F4DCE5)
  // 'blocked'   -> LIGHT GREY (#ECECEC)
  let status: ComputedDaySummary["status"] = "available";
  if (computedSlots.length === 0 || availableCount === 0) {
    status = "booked";
  } else if (bookedCount > 0) {
    status = "partial";
  }

  return {
    dateKey,
    status,
    availableCount,
    bookedCount,
    totalSlots: computedSlots.length,
    blockedReason: null,
    blockType: null,
    slots: computedSlots,
  };
}

export function computeMonthAvailability(
  db: GrandMomentsDatabase,
  hallId: string,
  year: number,
  monthZeroIndexed: number
): Record<string, ComputedDaySummary> {
  const daysInMonth = new Date(year, monthZeroIndexed + 1, 0).getDate();
  const todayKey = todayDateKey();
  const map: Record<string, ComputedDaySummary> = {};

  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(monthZeroIndexed + 1).padStart(2, "0")}-${String(
      d
    ).padStart(2, "0")}`;
    map[key] = computeDayAvailability(db, hallId, key, todayKey);
  }
  return map;
}

export function checkIntervalConflict(
  db: GrandMomentsDatabase,
  hallId: string,
  dateKey: string,
  startMinute: number,
  endMinute: number,
  excludeBookingId?: string
): { conflict: boolean; reason?: string } {
  const block = db.blockedDates.find(
    (b) => b.hallId === hallId && b.dateKey === dateKey
  );
  if (block) {
    return {
      conflict: true,
      reason: `This date is blocked (${block.blockType}: ${block.reason}).`,
    };
  }

  const now = Date.now();
  const clash = db.hallBookings.find((b) => {
    if (excludeBookingId && b.id === excludeBookingId) return false;
    if (b.hallId !== hallId || b.eventDate !== dateKey) return false;
    if (!BLOCKING_STATUSES.has(b.status)) return false;
    if (
      b.status === "Temporarily Reserved" &&
      b.holdExpiresAt &&
      new Date(b.holdExpiresAt).getTime() <= now
    ) {
      return false;
    }
    return intervalsOverlap(startMinute, endMinute, b.startMinute, b.endMinute);
  });

  if (clash) {
    return {
      conflict: true,
      reason: `Overlaps with an existing ${clash.status.toLowerCase()} booking (${clash.slotLabel}).`,
    };
  }
  return { conflict: false };
}
