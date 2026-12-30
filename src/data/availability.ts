export type DateAvailabilityStatus =
  | "available"
  | "partial"
  | "booked"
  | "disabled";

export type SlotDurationKey =
  | "all"
  | "1-hour"
  | "2-hour"
  | "3-hour"
  | "half-day"
  | "full-day";

export interface TimeSlotOption {
  id: string;
  durationKey: Exclude<SlotDurationKey, "all">;
  durationLabel: string;
  sessionLabel: string;
  timing: string;
  description: string;
  priceMultiplier: number; // fraction of hall starting price for illustrative preview
}

export const DURATION_FILTERS: { key: SlotDurationKey; label: string }[] = [
  { key: "all", label: "All Options" },
  { key: "1-hour", label: "1 Hour" },
  { key: "2-hour", label: "2 Hours" },
  { key: "3-hour", label: "3 Hours" },
  { key: "half-day", label: "Half-Day" },
  { key: "full-day", label: "Full-Day" },
];

export const TIME_SLOT_OPTIONS: TimeSlotOption[] = [
  {
    id: "1hr-morning-visit",
    durationKey: "1-hour",
    durationLabel: "1 Hour",
    sessionLabel: "Quick Ceremony / Photo Session",
    timing: "10:00 AM – 11:00 AM",
    description: "Ideal for private portraits, ring blessings, or venue previews",
    priceMultiplier: 0.14,
  },
  {
    id: "2hr-midday",
    durationKey: "2-hour",
    durationLabel: "2 Hours",
    sessionLabel: "Intimate Gathering Session",
    timing: "11:30 AM – 01:30 PM",
    description: "Well suited for small family lunches & felicitation rituals",
    priceMultiplier: 0.26,
  },
  {
    id: "3hr-afternoon",
    durationKey: "3-hour",
    durationLabel: "3 Hours",
    sessionLabel: "Celebration & Ritual Slot",
    timing: "02:30 PM – 05:30 PM",
    description: "Popular for naming ceremonies, birthdays & haldi functions",
    priceMultiplier: 0.38,
  },
  {
    id: "half-day-morning",
    durationKey: "half-day",
    durationLabel: "Half-Day · 6 Hrs",
    sessionLabel: "Morning Muhurtham Session",
    timing: "07:00 AM – 01:00 PM",
    description: "Traditional dawn wedding rituals, mandapam & lunch wing",
    priceMultiplier: 0.72,
  },
  {
    id: "half-day-evening",
    durationKey: "half-day",
    durationLabel: "Half-Day · 6 Hrs",
    sessionLabel: "Evening Reception Session",
    timing: "04:30 PM – 10:30 PM",
    description: "Chandelier ballroom ambience, stage lights & evening feast",
    priceMultiplier: 0.85,
  },
  {
    id: "full-day-grand",
    durationKey: "full-day",
    durationLabel: "Full-Day · 14 Hrs",
    sessionLabel: "Full-Day Grand Celebration",
    timing: "08:00 AM – 10:00 PM",
    description: "Complete exclusive hall, dining wing & bridal suites access",
    priceMultiplier: 1.35,
  },
];

export interface DayAvailability {
  dateKey: string; // YYYY-MM-DD
  status: DateAvailabilityStatus;
  bookedSlotIds: string[];
  availableCount: number;
  note?: string;
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(dateKey: string): string {
  if (!dateKey) return "";
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Deterministic demo availability schedule generator per hall + date.
 * Ensures realistic patterns (higher bookings on weekends & select muhurtham dates)
 * without server/client hydration mismatches.
 */
export function getDayAvailability(
  hallSlug: string,
  year: number,
  month: number,
  day: number,
  todayKey: string
): DayAvailability {
  const dateObj = new Date(year, month, day);
  const dateKey = formatDateKey(dateObj);

  if (dateKey < todayKey) {
    return {
      dateKey,
      status: "disabled",
      bookedSlotIds: TIME_SLOT_OPTIONS.map((s) => s.id),
      availableCount: 0,
      note: "Past date",
    };
  }

  const dayOfWeek = dateObj.getDay(); // 0=Sun, 6=Sat
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6 || dayOfWeek === 5;
  const seed = hashSeed(`${hallSlug}|${dateKey}`);
  const roll = seed % 100;

  // Deterministic booked threshold (weekends book more heavily)
  const fullyBookedCutoff = isWeekend ? 26 : 12;
  const partialCutoff = isWeekend ? 68 : 42;

  if (roll < fullyBookedCutoff) {
    return {
      dateKey,
      status: "booked",
      bookedSlotIds: TIME_SLOT_OPTIONS.map((s) => s.id),
      availableCount: 0,
      note: isWeekend ? "Reserved for Wedding Celebration" : "Fully Reserved",
    };
  }

  if (roll < partialCutoff) {
    const bookedSlotIds = new Set<string>();
    const variant = seed % 4;
    if (variant === 0) {
      // Evening booked -> Full-day unavailable too
      bookedSlotIds.add("half-day-evening");
      bookedSlotIds.add("full-day-grand");
    } else if (variant === 1) {
      // Morning booked -> Full-day unavailable too
      bookedSlotIds.add("half-day-morning");
      bookedSlotIds.add("1hr-morning-visit");
      bookedSlotIds.add("full-day-grand");
    } else if (variant === 2) {
      // Midday & afternoon booked
      bookedSlotIds.add("2hr-midday");
      bookedSlotIds.add("3hr-afternoon");
      bookedSlotIds.add("full-day-grand");
    } else {
      bookedSlotIds.add("half-day-evening");
      bookedSlotIds.add("3hr-afternoon");
      bookedSlotIds.add("full-day-grand");
    }

    const availableCount = TIME_SLOT_OPTIONS.filter(
      (s) => !bookedSlotIds.has(s.id)
    ).length;

    return {
      dateKey,
      status: "partial",
      bookedSlotIds: Array.from(bookedSlotIds),
      availableCount,
      note: `${availableCount} of ${TIME_SLOT_OPTIONS.length} sessions open`,
    };
  }

  return {
    dateKey,
    status: "available",
    bookedSlotIds: [],
    availableCount: TIME_SLOT_OPTIONS.length,
    note: "All sessions available",
  };
}

export function formatEstimateINR(startingPrice: number, multiplier: number): string {
  const raw = Math.round((startingPrice * multiplier) / 1000) * 1000;
  return `₹${raw.toLocaleString("en-IN")}`;
}
