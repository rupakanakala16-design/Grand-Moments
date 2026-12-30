import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { HALLS } from "@/data/halls";
import { SITE_CONFIG } from "@/data/site";
import { addDaysKey, todayDateKey } from "@/lib/time-utils";
import { hashPassword } from "./auth";
import type {
  GrandMomentsDatabase,
  EnrichedBooking,
  HallBookingRecord,
  BookingPaymentRecord,
} from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "grand-moments-db.json");

declare global {
  var __gmDbLock: Promise<void> | undefined;
}

function makeId(): string {
  return randomUUID();
}

export function buildSeedDatabase(): GrandMomentsDatabase {
  const nowIso = new Date().toISOString();
  const today = todayDateKey();

  // Demo Users (salted scrypt hashed passwords — never stored in plaintext!)
  const ownerId = "usr-owner-grandmoments";
  const cust1Id = "usr-cust-ananya";
  const cust2Id = "usr-cust-ramesh";

  const profiles = [
    {
      id: ownerId,
      email: "owner@grandmoments.example",
      fullName: "Vikramaditya Rao",
      phone: "+91 98765 43210",
      passwordHash: hashPassword("GrandOwner@2026"),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: cust1Id,
      email: "ananya@example.com",
      fullName: "Ananya Reddy",
      phone: "+91 98480 11223",
      passwordHash: hashPassword("Customer@2026"),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: cust2Id,
      email: "ramesh@example.com",
      fullName: "Ramesh Naidu",
      phone: "+91 99123 44556",
      passwordHash: hashPassword("Customer@2026"),
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const userRoles = [
    {
      id: "role-owner-1",
      userId: ownerId,
      role: "owner" as const,
      verified: true,
      createdAt: nowIso,
    },
    {
      id: "role-cust-1",
      userId: cust1Id,
      role: "customer" as const,
      verified: true,
      createdAt: nowIso,
    },
    {
      id: "role-cust-2",
      userId: cust2Id,
      role: "customer" as const,
      verified: true,
      createdAt: nowIso,
    },
  ];

  // Seed Function Halls directly from existing Grand Moments catalog (preserving exact images!)
  const functionHalls = HALLS.map((h, idx) => ({
    id: `hall-${h.slug}`,
    slug: h.slug,
    name: h.name,
    shortTag: h.shortTag,
    capacity: h.capacity,
    floatingCapacity: h.floatingCapacity,
    dimensions: h.dimensions,
    areaSqFt: h.areaSqFt,
    ceilingHeight: h.ceilingHeight,
    acAvailability: h.acAvailability,
    parkingCapacity: h.parkingCapacity,
    diningFacilities: h.diningFacilities,
    stageOptions: h.stageOptions,
    cateringAvailability: h.cateringAvailability,
    rooms: h.rooms,
    startingPrice: h.startingPrice,
    suitableFor: h.suitableFor,
    highlights: h.highlights,
    shortDescription: h.shortDescription,
    fullDescription: h.fullDescription,
    primaryImage: h.image,
    isActive: true,
    sortOrder: idx,
    createdAt: nowIso,
    updatedAt: nowIso,
  }));

  const hallImages = HALLS.flatMap((h) =>
    h.gallery.map((g, i) => ({
      id: `img-${h.slug}-${i}`,
      hallId: `hall-${h.slug}`,
      imageUrl: g.src,
      altText: g.alt,
      caption: g.caption,
      isPrimary: i === 0,
      sortOrder: i,
    }))
  );

  // EXACT 7 Default Configurable Booking Sessions (global defaults: hallId = null)
  const hallTimeSlots = [
    {
      id: "slot-1hr",
      hallId: null,
      name: "1 Hour",
      durationLabel: "1 Hour",
      startMinute: 9 * 60, // 9 AM
      endMinute: 10 * 60, // 10 AM
      priceMultiplier: 0.15,
      fixedPrice: null,
      isActive: true,
      sortOrder: 1,
    },
    {
      id: "slot-2hr",
      hallId: null,
      name: "2 Hours",
      durationLabel: "2 Hours",
      startMinute: 9 * 60, // 9 AM
      endMinute: 11 * 60, // 11 AM
      priceMultiplier: 0.25,
      fixedPrice: null,
      isActive: true,
      sortOrder: 2,
    },
    {
      id: "slot-3hr",
      hallId: null,
      name: "3 Hours",
      durationLabel: "3 Hours",
      startMinute: 9 * 60, // 9 AM
      endMinute: 12 * 60, // 12 PM
      priceMultiplier: 0.35,
      fixedPrice: null,
      isActive: true,
      sortOrder: 3,
    },
    {
      id: "slot-morning",
      hallId: null,
      name: "Morning",
      durationLabel: "4 Hours",
      startMinute: 9 * 60, // 9 AM
      endMinute: 13 * 60, // 1 PM
      priceMultiplier: 0.55,
      fixedPrice: null,
      isActive: true,
      sortOrder: 4,
    },
    {
      id: "slot-afternoon",
      hallId: null,
      name: "Afternoon",
      durationLabel: "4 Hours",
      startMinute: 13 * 60, // 1 PM
      endMinute: 17 * 60, // 5 PM
      priceMultiplier: 0.55,
      fixedPrice: null,
      isActive: true,
      sortOrder: 5,
    },
    {
      id: "slot-evening",
      hallId: null,
      name: "Evening",
      durationLabel: "4 Hours",
      startMinute: 18 * 60, // 6 PM
      endMinute: 22 * 60, // 10 PM
      priceMultiplier: 0.75,
      fixedPrice: null,
      isActive: true,
      sortOrder: 6,
    },
    {
      id: "slot-full-day",
      hallId: null,
      name: "Full Day",
      durationLabel: "13 Hours",
      startMinute: 9 * 60, // 9 AM
      endMinute: 22 * 60, // 10 PM
      priceMultiplier: 1.25,
      fixedPrice: null,
      isActive: true,
      sortOrder: 7,
    },
  ];

  // Booking Customers
  const bookingCustomers = [
    {
      id: "bcust-ananya",
      userId: cust1Id,
      fullName: "Ananya Reddy",
      phone: "+91 98480 11223",
      email: "ananya@example.com",
      notes: "Prefers pastel ivory & blush floral themes.",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "bcust-ramesh",
      userId: cust2Id,
      fullName: "Ramesh Naidu",
      phone: "+91 99123 44556",
      email: "ramesh@example.com",
      notes: "VIP family host; requests traditional brassware dining setup.",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  // Realistic Demo Bookings (spanning today, upcoming days -> shows Gold, Silver, Light Pink!)
  const hallBookings: HallBookingRecord[] = [
    {
      id: "bk-demo-1",
      bookingRef: "GM-270101",
      hallId: "hall-grand-palace-hall",
      customerId: "bcust-ananya",
      userId: cust1Id,
      slotId: "slot-evening",
      eventName: "Reddy & Rao Grand Reception",
      eventType: "Wedding Reception",
      eventDate: today,
      startMinute: 18 * 60,
      endMinute: 22 * 60,
      slotLabel: "Evening (6 PM – 10 PM)",
      guestCount: 950,
      status: "Confirmed",
      holdExpiresAt: null,
      totalAmount: 90000,
      advanceAmount: 30000,
      paidAmount: 60000,
      pendingAmount: 30000,
      paymentStatus: "Partial",
      notes: "Demo booking — includes chandelier lighting & bridal suite.",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "bk-demo-2",
      bookingRef: "GM-270102",
      hallId: "hall-grand-palace-hall",
      customerId: "bcust-ramesh",
      userId: cust2Id,
      slotId: "slot-full-day",
      eventName: "Naidu Family Royal Wedding",
      eventType: "Wedding",
      eventDate: addDaysKey(today, 3),
      startMinute: 9 * 60,
      endMinute: 22 * 60,
      slotLabel: "Full Day (9 AM – 10 PM)",
      guestCount: 1400,
      status: "Confirmed",
      holdExpiresAt: null,
      totalAmount: 150000,
      advanceAmount: 50000,
      paidAmount: 150000,
      pendingAmount: 0,
      paymentStatus: "Paid",
      notes: "Demo full-day booking — blocks all overlapping sessions automatically.",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "bk-demo-3",
      bookingRef: "GM-270103",
      hallId: "hall-grand-palace-hall",
      customerId: "bcust-ananya",
      userId: cust1Id,
      slotId: "slot-morning",
      eventName: "Karthik & Ananya Muhurtham",
      eventType: "Wedding",
      eventDate: addDaysKey(today, 6),
      startMinute: 9 * 60,
      endMinute: 13 * 60,
      slotLabel: "Morning (9 AM – 1 PM)",
      guestCount: 700,
      status: "Pending",
      holdExpiresAt: null,
      totalAmount: 66000,
      advanceAmount: 16500,
      paidAmount: 0,
      pendingAmount: 66000,
      paymentStatus: "Unpaid",
      notes: "Demo pending request — Afternoon & Evening remain available!",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "bk-demo-4",
      bookingRef: "GM-270104",
      hallId: "hall-royal-celebration-hall",
      customerId: "bcust-ramesh",
      userId: cust2Id,
      slotId: "slot-morning",
      eventName: "Sri Lakshmi Traditional Muhurtham",
      eventType: "Wedding",
      eventDate: addDaysKey(today, 2),
      startMinute: 9 * 60,
      endMinute: 13 * 60,
      slotLabel: "Morning (9 AM – 1 PM)",
      guestCount: 850,
      status: "Confirmed",
      holdExpiresAt: null,
      totalAmount: 47000,
      advanceAmount: 20000,
      paidAmount: 20000,
      pendingAmount: 27000,
      paymentStatus: "Partial",
      notes: "Demo booking — homam ventilation & jasmine mandapam.",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "bk-demo-5",
      bookingRef: "GM-270105",
      hallId: "hall-pearl-mini-hall",
      customerId: "bcust-ananya",
      userId: cust1Id,
      slotId: "slot-afternoon",
      eventName: "Aarav Naming Ceremony",
      eventType: "Naming Ceremony",
      eventDate: addDaysKey(today, 10),
      startMinute: 13 * 60,
      endMinute: 17 * 60,
      slotLabel: "Afternoon (1 PM – 5 PM)",
      guestCount: 220,
      status: "Confirmed",
      holdExpiresAt: null,
      totalAmount: 14000,
      advanceAmount: 5000,
      paidAmount: 5000,
      pendingAmount: 9000,
      paymentStatus: "Partial",
      notes: "Demo booking — wooden cradle stage requested.",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: "bk-demo-6",
      bookingRef: "GM-270106",
      hallId: "hall-royal-garden-venue",
      customerId: "bcust-ramesh",
      userId: cust2Id,
      slotId: "slot-evening",
      eventName: "Starlit Sangeet Night",
      eventType: "Wedding Reception",
      eventDate: addDaysKey(today, 12),
      startMinute: 18 * 60,
      endMinute: 22 * 60,
      slotLabel: "Evening (6 PM – 10 PM)",
      guestCount: 650,
      status: "Confirmed",
      holdExpiresAt: null,
      totalAmount: 71000,
      advanceAmount: 25000,
      paidAmount: 25000,
      pendingAmount: 46000,
      paymentStatus: "Partial",
      notes: "Demo outdoor lawn sangeet booking.",
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  // Blocked Dates (Owner Holiday / Maintenance — shows LIGHT GREY #ECECEC)
  const blockedDates = [
    {
      id: "blk-demo-1",
      hallId: "hall-grand-palace-hall",
      dateKey: addDaysKey(today, 8),
      reason: "Annual Chandelier & Acoustic Maintenance",
      blockType: "Maintenance" as const,
      createdBy: ownerId,
      createdAt: nowIso,
    },
    {
      id: "blk-demo-2",
      hallId: "hall-royal-celebration-hall",
      dateKey: addDaysKey(today, 5),
      reason: "Public Holiday — Venue Closed",
      blockType: "Holiday" as const,
      createdBy: ownerId,
      createdAt: nowIso,
    },
  ];

  // Sample Payments (explicitly flagged isDemo: true)
  const bookingPayments: BookingPaymentRecord[] = [
    {
      id: "pay-demo-1",
      bookingId: "bk-demo-1",
      customerId: "bcust-ananya",
      amount: 30000,
      paymentType: "Advance",
      method: "UPI",
      referenceNo: "DEMO-UPI-489120",
      status: "Verified",
      isDemo: true,
      recordedBy: ownerId,
      notes: "Sample verified advance payment (UPI).",
      paidAt: addDaysKey(today, -10) + "T10:30:00.000Z",
      createdAt: nowIso,
    },
    {
      id: "pay-demo-2",
      bookingId: "bk-demo-1",
      customerId: "bcust-ananya",
      amount: 30000,
      paymentType: "Balance",
      method: "Bank Transfer",
      referenceNo: "DEMO-NEFT-772341",
      status: "Verified",
      isDemo: true,
      recordedBy: ownerId,
      notes: "Sample second installment verified by owner.",
      paidAt: addDaysKey(today, -2) + "T14:15:00.000Z",
      createdAt: nowIso,
    },
    {
      id: "pay-demo-3",
      bookingId: "bk-demo-2",
      customerId: "bcust-ramesh",
      amount: 150000,
      paymentType: "Balance",
      method: "Bank Transfer",
      referenceNo: "DEMO-RTGS-903211",
      status: "Verified",
      isDemo: true,
      recordedBy: ownerId,
      notes: "Sample full payment settled via RTGS.",
      paidAt: addDaysKey(today, -5) + "T11:45:00.000Z",
      createdAt: nowIso,
    },
    {
      id: "pay-demo-4",
      bookingId: "bk-demo-4",
      customerId: "bcust-ramesh",
      amount: 20000,
      paymentType: "Advance",
      method: "Cash",
      referenceNo: "DEMO-CASH-0041",
      status: "Verified",
      isDemo: true,
      recordedBy: ownerId,
      notes: "Sample cash advance receipted at front desk.",
      paidAt: addDaysKey(today, -7) + "T16:00:00.000Z",
      createdAt: nowIso,
    },
    {
      id: "pay-demo-5",
      bookingId: "bk-demo-5",
      customerId: "bcust-ananya",
      amount: 5000,
      paymentType: "Advance",
      method: "Online Gateway",
      referenceNo: "DEMO-PG-551290",
      status: "Verified",
      isDemo: true,
      recordedBy: ownerId,
      notes: "Sample online gateway demo receipt.",
      paidAt: addDaysKey(today, -3) + "T09:20:00.000Z",
      createdAt: nowIso,
    },
    {
      id: "pay-demo-6",
      bookingId: "bk-demo-6",
      customerId: "bcust-ramesh",
      amount: 25000,
      paymentType: "Advance",
      method: "UPI",
      referenceNo: "DEMO-UPI-883412",
      status: "Verified",
      isDemo: true,
      recordedBy: ownerId,
      notes: "Sample UPI advance for Sangeet evening.",
      paidAt: addDaysKey(today, -1) + "T17:10:00.000Z",
      createdAt: nowIso,
    },
  ];

  // Audit Status History
  const bookingStatusHistory = hallBookings.map((b) => ({
    id: `hist-${b.id}`,
    bookingId: b.id,
    previousStatus: null,
    newStatus: b.status,
    changedBy: ownerId,
    changedByName: "System Seed (Demo)",
    note: `Sample ${b.status.toLowerCase()} booking created for demonstration.`,
    createdAt: nowIso,
  }));

  // Sample Cancellation Request
  const bookingCancellations = [
    {
      id: "can-demo-1",
      bookingId: "bk-demo-5",
      requestedBy: cust1Id,
      reason: "Family requested rescheduling to next month due to travel plans.",
      policyTier: "7–14 days prior (25% refund)",
      refundPercentage: 25,
      refundAmount: 1250,
      status: "Requested" as const,
      adminNote: "",
      reviewedBy: null,
      reviewedAt: null,
      createdAt: nowIso,
    },
  ];

  // Sample Public Enquiry
  const bookingEnquiries = [
    {
      id: "enq-demo-1",
      enquiryRef: "ENQ-90412",
      customerName: "Srinivas Rao",
      phone: "+91 97012 33445",
      email: "srinivas@example.com",
      eventType: "Corporate Event / Summit",
      hallId: "hall-emerald-convention-hall",
      hallSlug: "emerald-convention-hall",
      eventDate: addDaysKey(today, 21),
      guestCount: 1200,
      requirements: "Looking for podium AV setup and lunch buffet for 1,200 delegates.",
      status: "New" as const,
      createdAt: nowIso,
    },
  ];

  const ownerSettings = {
    businessName: SITE_CONFIG.businessName,
    holdDurationMinutes: 20,
    defaultAdvancePercentage: 25,
    taxRatePercent: 18,
    currency: "INR",
    cancellationPolicy: [
      { daysBefore: 30, refundPercent: 80, label: "30+ days prior (80% refund)" },
      { daysBefore: 15, refundPercent: 50, label: "15–29 days prior (50% refund)" },
      { daysBefore: 7, refundPercent: 25, label: "7–14 days prior (25% refund)" },
      { daysBefore: 0, refundPercent: 0, label: "Under 7 days (Non-refundable)" },
    ],
    contactPhone: SITE_CONFIG.phone,
    contactEmail: SITE_CONFIG.email,
    address: SITE_CONFIG.address,
    updatedAt: nowIso,
  };

  return {
    profiles,
    userRoles,
    functionHalls,
    hallImages,
    hallTimeSlots,
    blockedDates,
    bookingCustomers,
    hallBookings,
    bookingStatusHistory,
    bookingPayments,
    bookingCancellations,
    bookingEnquiries,
    ownerSettings,
  };
}

function ensureDbFile(): GrandMomentsDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seed = buildSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw) as GrandMomentsDatabase;
}

function saveDbAtomic(db: GrandMomentsDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.${makeId()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

/**
 * Automatically expires abandoned "Temporarily Reserved" holds whose holdExpiresAt <= now.
 */
export function expireAbandonedHoldsInPlace(db: GrandMomentsDatabase): boolean {
  const now = Date.now();
  let changed = false;
  for (const booking of db.hallBookings) {
    if (
      booking.status === "Temporarily Reserved" &&
      booking.holdExpiresAt &&
      new Date(booking.holdExpiresAt).getTime() <= now
    ) {
      booking.status = "Cancelled";
      booking.holdExpiresAt = null;
      booking.updatedAt = new Date().toISOString();
      db.bookingStatusHistory.push({
        id: `hist-${makeId()}`,
        bookingId: booking.id,
        previousStatus: "Temporarily Reserved",
        newStatus: "Cancelled",
        changedBy: "system",
        changedByName: "Hold Expiration Timer",
        note: "Temporary reservation hold expired automatically and slot was released.",
        createdAt: new Date().toISOString(),
      });
      changed = true;
    }
  }
  return changed;
}

/**
 * Read-only accessor (also auto-expires stale holds if any exist).
 */
export async function readDb(): Promise<GrandMomentsDatabase> {
  return withDbTransaction(async (db) => db);
}

/**
 * Atomic async mutex transaction preventing race conditions and double-bookings.
 */
export async function withDbTransaction<T>(
  fn: (db: GrandMomentsDatabase) => Promise<T> | T
): Promise<T> {
  const prevLock = globalThis.__gmDbLock ?? Promise.resolve();
  let release!: () => void;
  const nextLock = new Promise<void>((resolve) => {
    release = resolve;
  });
  globalThis.__gmDbLock = prevLock.then(() => nextLock);

  await prevLock;
  try {
    const db = ensureDbFile();
    const expired = expireAbandonedHoldsInPlace(db);
    const result = await fn(db);
    // Persist on any call that expired holds or mutated state
    if (expired || result !== db) {
      saveDbAtomic(db);
    }
    return result;
  } finally {
    release();
  }
}

export function recalcBookingPaymentTotals(
  db: GrandMomentsDatabase,
  booking: HallBookingRecord
): void {
  const payments = db.bookingPayments.filter((p) => p.bookingId === booking.id);
  const totalVerifiedIn = payments
    .filter((p) => p.status === "Verified" && p.paymentType !== "Refund")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalRefunded = payments
    .filter((p) => p.status === "Refunded" || p.paymentType === "Refund")
    .reduce((sum, p) => sum + p.amount, 0);

  booking.paidAmount = Math.max(0, totalVerifiedIn - totalRefunded);
  booking.pendingAmount = Math.max(0, booking.totalAmount - totalVerifiedIn);

  if (totalRefunded > 0 && booking.status === "Cancelled") {
    booking.paymentStatus = "Refunded";
  } else if (totalVerifiedIn >= booking.totalAmount && booking.totalAmount > 0) {
    booking.paymentStatus = "Paid";
  } else if (totalVerifiedIn > 0) {
    booking.paymentStatus = "Partial";
  } else {
    booking.paymentStatus = "Unpaid";
  }
  booking.updatedAt = new Date().toISOString();
}

export function enrichBookings(
  db: GrandMomentsDatabase,
  bookings: HallBookingRecord[]
): EnrichedBooking[] {
  const hallMap = new Map(db.functionHalls.map((h) => [h.id, h]));
  const custMap = new Map(db.bookingCustomers.map((c) => [c.id, c]));

  return bookings.map((b) => {
    const hall = hallMap.get(b.hallId);
    const cust = custMap.get(b.customerId);
    const history = db.bookingStatusHistory
      .filter((h) => h.bookingId === b.id)
      .sort((a, b2) => b2.createdAt.localeCompare(a.createdAt));

    return {
      ...b,
      hallName: hall?.name ?? "Unknown Hall",
      hallSlug: hall?.slug ?? "",
      hallImage: hall?.primaryImage ?? "/images/grand-palace-hall.jpg",
      customerName: cust?.fullName ?? "Guest",
      customerPhone: cust?.phone ?? "",
      customerEmail: cust?.email ?? "",
      history,
    };
  });
}

export function calculateRefundPolicy(
  db: GrandMomentsDatabase,
  eventDate: string,
  paidAmount: number,
  today = todayDateKey()
): { policyTier: string; refundPercentage: number; refundAmount: number } {
  const [ty, tm, td] = today.split("-").map(Number);
  const [ey, em, ed] = eventDate.split("-").map(Number);
  const daysBefore = Math.round(
    (new Date(ey, em - 1, ed).getTime() - new Date(ty, tm - 1, td).getTime()) /
      (1000 * 60 * 60 * 24)
  );

  const sorted = [...db.ownerSettings.cancellationPolicy].sort(
    (a, b) => b.daysBefore - a.daysBefore
  );
  const matched =
    sorted.find((t) => daysBefore >= t.daysBefore) ??
    sorted[sorted.length - 1] ?? {
      daysBefore: 0,
      refundPercent: 0,
      label: "Standard Policy (0% refund)",
    };

  const refundAmount = Math.round((paidAmount * matched.refundPercent) / 100);
  return {
    policyTier: matched.label,
    refundPercentage: matched.refundPercent,
    refundAmount,
  };
}
