export function minutesToLabel(minutes: number): string {
  const hrs24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hrs24 >= 12 ? "PM" : "AM";
  const hrs12 = hrs24 % 12 === 0 ? 12 : hrs24 % 12;
  if (mins === 0) return `${hrs12} ${suffix}`;
  return `${hrs12}:${String(mins).padStart(2, "0")} ${suffix}`;
}

export function formatRange(startMinute: number, endMinute: number): string {
  return `${minutesToLabel(startMinute)} – ${minutesToLabel(endMinute)}`;
}

export function minutesToHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function todayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysKey(baseKey: string, days: number): string {
  const [y, m, d] = baseKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function formatReadableDate(dateKey: string): string {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return dateKey;
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatLongDate(dateKey: string): string {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return dateKey;
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function daysUntil(dateKey: string): number {
  const [ty, tm, td] = todayDateKey().split("-").map(Number);
  const [ey, em, ed] = dateKey.split("-").map(Number);
  const todayMs = new Date(ty, tm - 1, td).getTime();
  const eventMs = new Date(ey, em - 1, ed).getTime();
  return Math.round((eventMs - todayMs) / (1000 * 60 * 60 * 24));
}

export function computeDurationLabel(startMinute: number, endMinute: number): string {
  const diff = endMinute - startMinute;
  const hrs = diff / 60;
  if (hrs >= 12) return "Full Day";
  if (Number.isInteger(hrs)) return hrs === 1 ? "1 Hour" : `${hrs} Hours`;
  return `${hrs.toFixed(1)} Hours`;
}
