import type { DateStatus } from "@/lib/types";

/**
 * Shared calendar status styling definitions used across BOTH Customer
 * and Owner portals so availability colors stay strictly consistent.
 */
export const CALENDAR_STATUS_CLASSES: Record<DateStatus | "neutral", string> = {
  available: "cal-status-available",
  booked: "cal-status-booked",
  partial: "cal-status-partial",
  blocked: "cal-status-blocked",
  neutral: "cal-status-neutral",
};

export const CALENDAR_STATUS_LEGEND: Array<{
  key: DateStatus | "neutral";
  label: string;
  className: string;
}> = [
  { key: "booked", label: "Completely Booked", className: "cal-status-booked" },
  { key: "partial", label: "Partially Booked", className: "cal-status-partial" },
  { key: "available", label: "Fully Available", className: "cal-status-available" },
  { key: "blocked", label: "Unavailable", className: "cal-status-blocked" },
];
