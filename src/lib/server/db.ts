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
  BookingCustomerRecord,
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
  const bookingCustomers: BookingCustomerRecord[] = [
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
      eventDate: "2027-02-02",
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
      eventDate: "2027-02-05",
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
      eventDate: "2027-02-11",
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

  // Extra realistic demo customers for January 2027 bookings
  const extraCustomers = [
    { id: "bcust-kavya", userId: null, fullName: "Kavya & Siddharth Verma", phone: "+91 98491 22334", email: "kavya.verma@example.com", notes: "Prefers champagne & ivory floral stage.", createdAt: nowIso, updatedAt: nowIso },
    { id: "bcust-suresh", userId: null, fullName: "Suresh Babu & Family", phone: "+91 99482 55667", email: "suresh.babu@example.com", notes: "Traditional South Indian wedding feast.", createdAt: nowIso, updatedAt: nowIso },
    { id: "bcust-meera", userId: null, fullName: "Meera & Aditya Kulkarni", phone: "+91 97014 88990", email: "meera.k@example.com", notes: "Engagement reception with warm amber lighting.", createdAt: nowIso, updatedAt: nowIso },
    { id: "bcust-venkat", userId: null, fullName: "Dr. Venkat Rao", phone: "+91 98660 33412", email: "venkat.rao@example.com", notes: "25th wedding anniversary gala dinner.", createdAt: nowIso, updatedAt: nowIso },
    { id: "bcust-priya", userId: null, fullName: "Priya & Nikhil Deshmukh", phone: "+91 98485 77112", email: "priya.d@example.com", notes: "Grand evening reception with live acoustic trio.", createdAt: nowIso, updatedAt: nowIso },
    { id: "bcust-harish", userId: null, fullName: "Harish & Divya Prasad", phone: "+91 99850 66221", email: "harish.prasad@example.com", notes: "First birthday celebration with dessert lounge.", createdAt: nowIso, updatedAt: nowIso },
    { id: "bcust-lakshmi", userId: null, fullName: "Lakshmi Narayana Family", phone: "+91 97033 19002", email: "lakshmi.n@example.com", notes: "Traditional morning muhurtham & banana-leaf dining.", createdAt: nowIso, updatedAt: nowIso },
  ];
  bookingCustomers.push(...extraCustomers);

  // January 2027 realistic demo bookings (exact non-overlapping schedule per hall & date!)
  // Grand Palace Hall matches the full January 2027 showcase distribution:
  //   Booked (Gold):        Jan 2, 6, 9, 13, 18, 22, 25, 29 (Full Day 9 AM–10 PM)
  //   Partial (Rose Gold):  Jan 1, 4, 8, 11, 16, 20, 23, 28, 31 (Morning/Afternoon/Evening)
  //   Holidays (Light Grey): Jan 14 (Makar Sankranti), Jan 15 (Pongal / Kanuma), Jan 26 (Republic Day)
  //   Available (Silver):   Jan 3, 5, 7, 10, 12, 17, 19, 21, 24, 27, 30
  const jan2027Bookings: Array<{
    id: string;
    ref: string;
    hallId: string;
    customerId: string;
    userId: string;
    slotId: string;
    eventName: string;
    eventType: string;
    eventDate: string;
    start: number;
    end: number;
    slotLabel: string;
    guests: number;
    status: "Confirmed" | "Pending";
    total: number;
    paid: number;
    notes: string;
  }> = [
    // --- GRAND PALACE HALL (exact 31-day January 2027 showcase) ---
    { id: "bk-jan-gp-01", ref: "GM-270111", hallId: "hall-grand-palace-hall", customerId: "bcust-venkat", userId: cust1Id, slotId: "slot-evening", eventName: "New Year Anniversary Soiree", eventType: "Anniversary", eventDate: "2027-01-01", start: 18 * 60, end: 22 * 60, slotLabel: "Evening (6 PM – 10 PM)", guests: 650, status: "Confirmed", total: 90000, paid: 90000, notes: "Demo January 2027 booking — Morning & Afternoon remain open." },
    { id: "bk-jan-gp-02", ref: "GM-270112", hallId: "hall-grand-palace-hall", customerId: "bcust-kavya", userId: cust2Id, slotId: "slot-full-day", eventName: "Verma Royal Wedding & Reception", eventType: "Wedding", eventDate: "2027-01-02", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 1450, status: "Confirmed", total: 150000, paid: 100000, notes: "Full-day reservation — blocks all overlapping sessions." },
    { id: "bk-jan-gp-04", ref: "GM-270114", hallId: "hall-grand-palace-hall", customerId: "bcust-meera", userId: cust1Id, slotId: "slot-morning", eventName: "Kulkarni Engagement Ceremony", eventType: "Engagement", eventDate: "2027-01-04", start: 9 * 60, end: 13 * 60, slotLabel: "Morning (9 AM – 1 PM)", guests: 520, status: "Confirmed", total: 66000, paid: 30000, notes: "Ring ceremony with pastel floral stage." },
    { id: "bk-jan-gp-06", ref: "GM-270116", hallId: "hall-grand-palace-hall", customerId: "bcust-suresh", userId: cust2Id, slotId: "slot-full-day", eventName: "Suresh Babu Family Grand Wedding", eventType: "Wedding", eventDate: "2027-01-06", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 1380, status: "Confirmed", total: 150000, paid: 75000, notes: "Full-day wedding with traditional dining wing." },
    { id: "bk-jan-gp-08", ref: "GM-270118", hallId: "hall-grand-palace-hall", customerId: "bcust-harish", userId: cust1Id, slotId: "slot-afternoon", eventName: "Aarohi Milestone Birthday", eventType: "Birthday", eventDate: "2027-01-08", start: 13 * 60, end: 17 * 60, slotLabel: "Afternoon (1 PM – 5 PM)", guests: 420, status: "Confirmed", total: 66000, paid: 66000, notes: "Pastel birthday banquet & live dessert counter." },
    { id: "bk-jan-gp-09", ref: "GM-270119", hallId: "hall-grand-palace-hall", customerId: "bcust-priya", userId: cust2Id, slotId: "slot-full-day", eventName: "Deshmukh Wedding & Gala Reception", eventType: "Wedding", eventDate: "2027-01-09", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 1500, status: "Confirmed", total: 150000, paid: 150000, notes: "Full-day chandelier ballroom takeover." },
    { id: "bk-jan-gp-11", ref: "GM-270121", hallId: "hall-grand-palace-hall", customerId: "bcust-lakshmi", userId: cust1Id, slotId: "slot-morning", eventName: "Lakshmi Narayana Muhurtham", eventType: "Wedding", eventDate: "2027-01-11", start: 9 * 60, end: 13 * 60, slotLabel: "Morning (9 AM – 1 PM)", guests: 780, status: "Confirmed", total: 66000, paid: 35000, notes: "Traditional morning wedding — Evening stays open." },
    { id: "bk-jan-gp-13", ref: "GM-270123", hallId: "hall-grand-palace-hall", customerId: "bcust-ramesh", userId: cust2Id, slotId: "slot-full-day", eventName: "Pre-Sankranti Royal Wedding", eventType: "Wedding", eventDate: "2027-01-13", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 1320, status: "Confirmed", total: 150000, paid: 90000, notes: "Full-day festive celebration & banquet." },
    { id: "bk-jan-gp-16", ref: "GM-270126", hallId: "hall-grand-palace-hall", customerId: "bcust-ananya", userId: cust1Id, slotId: "slot-evening", eventName: "Ananya & Karthik Reception", eventType: "Reception", eventDate: "2027-01-16", start: 18 * 60, end: 22 * 60, slotLabel: "Evening (6 PM – 10 PM)", guests: 920, status: "Confirmed", total: 90000, paid: 45000, notes: "Post-Sankranti grand evening reception." },
    { id: "bk-jan-gp-18", ref: "GM-270128", hallId: "hall-grand-palace-hall", customerId: "bcust-kavya", userId: cust2Id, slotId: "slot-full-day", eventName: "Grand Winter Muhurtham Gala", eventType: "Wedding", eventDate: "2027-01-18", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 1400, status: "Confirmed", total: 150000, paid: 120000, notes: "Full-day wedding celebration." },
    { id: "bk-jan-gp-20", ref: "GM-270130", hallId: "hall-grand-palace-hall", customerId: "bcust-venkat", userId: cust1Id, slotId: "slot-evening", eventName: "Silver Jubilee Anniversary Dinner", eventType: "Anniversary", eventDate: "2027-01-20", start: 18 * 60, end: 22 * 60, slotLabel: "Evening (6 PM – 10 PM)", guests: 480, status: "Confirmed", total: 90000, paid: 40000, notes: "Candlelit imperial table styling." },
    { id: "bk-jan-gp-22", ref: "GM-270132", hallId: "hall-grand-palace-hall", customerId: "bcust-suresh", userId: cust2Id, slotId: "slot-full-day", eventName: "Rao Lineage Royal Wedding", eventType: "Wedding", eventDate: "2027-01-22", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 1480, status: "Confirmed", total: 150000, paid: 150000, notes: "Full-day booking with bridal suites." },
    { id: "bk-jan-gp-23", ref: "GM-270133", hallId: "hall-grand-palace-hall", customerId: "bcust-meera", userId: cust1Id, slotId: "slot-morning", eventName: "Meera & Aditya Reception Brunch", eventType: "Reception", eventDate: "2027-01-23", start: 9 * 60, end: 13 * 60, slotLabel: "Morning (9 AM – 1 PM)", guests: 620, status: "Pending", total: 66000, paid: 0, notes: "Pending approval — Afternoon & Evening remain open." },
    { id: "bk-jan-gp-25", ref: "GM-270135", hallId: "hall-grand-palace-hall", customerId: "bcust-priya", userId: cust2Id, slotId: "slot-full-day", eventName: "Heritage Palace Full-Day Wedding", eventType: "Wedding", eventDate: "2027-01-25", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 1350, status: "Confirmed", total: 150000, paid: 80000, notes: "Full-day booking before Republic Day." },
    { id: "bk-jan-gp-28", ref: "GM-270138", hallId: "hall-grand-palace-hall", customerId: "bcust-harish", userId: cust1Id, slotId: "slot-afternoon", eventName: "Prasad Family Birthday Celebration", eventType: "Birthday", eventDate: "2027-01-28", start: 13 * 60, end: 17 * 60, slotLabel: "Afternoon (1 PM – 5 PM)", guests: 380, status: "Confirmed", total: 66000, paid: 33000, notes: "Evening session remains open." },
    { id: "bk-jan-gp-29", ref: "GM-270139", hallId: "hall-grand-palace-hall", customerId: "bcust-lakshmi", userId: cust2Id, slotId: "slot-full-day", eventName: "Grand Finale January Wedding", eventType: "Wedding", eventDate: "2027-01-29", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 1420, status: "Confirmed", total: 150000, paid: 100000, notes: "Full-day booking with valet service." },
    { id: "bk-jan-gp-31", ref: "GM-270141", hallId: "hall-grand-palace-hall", customerId: "bcust-ananya", userId: cust1Id, slotId: "slot-evening", eventName: "Month-End Engagement Gala", eventType: "Engagement", eventDate: "2027-01-31", start: 18 * 60, end: 22 * 60, slotLabel: "Evening (6 PM – 10 PM)", guests: 560, status: "Confirmed", total: 90000, paid: 45000, notes: "Evening session reserved; Morning & Afternoon open." },

    // --- DISTRIBUTED ACROSS OTHER 5 HALLS (zero overlaps!) ---
    { id: "bk-jan-rc-02", ref: "GM-270202", hallId: "hall-royal-celebration-hall", customerId: "bcust-lakshmi", userId: cust1Id, slotId: "slot-morning", eventName: "Golden Mandapam Muhurtham", eventType: "Wedding", eventDate: "2027-01-02", start: 9 * 60, end: 13 * 60, slotLabel: "Morning (9 AM – 1 PM)", guests: 820, status: "Confirmed", total: 47000, paid: 25000, notes: "Traditional jasmine temple stage." },
    { id: "bk-jan-rc-09", ref: "GM-270209", hallId: "hall-royal-celebration-hall", customerId: "bcust-suresh", userId: cust2Id, slotId: "slot-full-day", eventName: "Sankranti Season Wedding", eventType: "Wedding", eventDate: "2027-01-09", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 960, status: "Confirmed", total: 106500, paid: 50000, notes: "Full-day sacred mandapam." },
    { id: "bk-jan-rc-20", ref: "GM-270220", hallId: "hall-royal-celebration-hall", customerId: "bcust-kavya", userId: cust1Id, slotId: "slot-evening", eventName: "Traditional Engagement Evening", eventType: "Engagement", eventDate: "2027-01-20", start: 18 * 60, end: 22 * 60, slotLabel: "Evening (6 PM – 10 PM)", guests: 650, status: "Confirmed", total: 64000, paid: 32000, notes: "Carved pillars with rose garlands." },
    { id: "bk-jan-cb-04", ref: "GM-270304", hallId: "hall-crystal-banquet-hall", customerId: "bcust-harish", userId: cust1Id, slotId: "slot-evening", eventName: "Diya 50th Birthday Gala", eventType: "Birthday", eventDate: "2027-01-04", start: 18 * 60, end: 22 * 60, slotLabel: "Evening (6 PM – 10 PM)", guests: 360, status: "Confirmed", total: 37500, paid: 37500, notes: "Champagne satin round tables." },
    { id: "bk-jan-cb-16", ref: "GM-270316", hallId: "hall-crystal-banquet-hall", customerId: "bcust-venkat", userId: cust2Id, slotId: "slot-full-day", eventName: "Golden Anniversary Banquet", eventType: "Anniversary", eventDate: "2027-01-16", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 470, status: "Confirmed", total: 62500, paid: 40000, notes: "Full-day family reunion & banquet." },
    { id: "bk-jan-ec-08", ref: "GM-270408", hallId: "hall-emerald-convention-hall", customerId: "bcust-priya", userId: cust2Id, slotId: "slot-full-day", eventName: "Coastal Annual Leadership Summit", eventType: "Corporate Event", eventDate: "2027-01-08", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 1650, status: "Confirmed", total: 187500, paid: 100000, notes: "Column-free keynote auditorium & buffet." },
    { id: "bk-jan-ec-22", ref: "GM-270422", hallId: "hall-emerald-convention-hall", customerId: "bcust-ramesh", userId: cust2Id, slotId: "slot-evening", eventName: "Vizag Grand Wedding Reception", eventType: "Reception", eventDate: "2027-01-22", start: 18 * 60, end: 22 * 60, slotLabel: "Evening (6 PM – 10 PM)", guests: 1800, status: "Confirmed", total: 112500, paid: 60000, notes: "Emerald stage & VIP lounge." },
    { id: "bk-jan-pm-06", ref: "GM-270506", hallId: "hall-pearl-mini-hall", customerId: "bcust-meera", userId: cust1Id, slotId: "slot-afternoon", eventName: "Vihaan Cradle Ceremony", eventType: "Naming Ceremony", eventDate: "2027-01-06", start: 13 * 60, end: 17 * 60, slotLabel: "Afternoon (1 PM – 5 PM)", guests: 190, status: "Confirmed", total: 14000, paid: 14000, notes: "Antique wooden swing with jasmine." },
    { id: "bk-jan-pm-18", ref: "GM-270518", hallId: "hall-pearl-mini-hall", customerId: "bcust-harish", userId: cust1Id, slotId: "slot-full-day", eventName: "Intimate Family Anniversary", eventType: "Anniversary", eventDate: "2027-01-18", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 240, status: "Confirmed", total: 31500, paid: 20000, notes: "Full-day boutique hold." },
    { id: "bk-jan-rg-11", ref: "GM-270611", hallId: "hall-royal-garden-venue", customerId: "bcust-kavya", userId: cust2Id, slotId: "slot-evening", eventName: "Twilight Fairy-Light Reception", eventType: "Reception", eventDate: "2027-01-11", start: 18 * 60, end: 22 * 60, slotLabel: "Evening (6 PM – 10 PM)", guests: 680, status: "Confirmed", total: 71500, paid: 40000, notes: "Open-air floral canopy & live grills." },
    { id: "bk-jan-rg-25", ref: "GM-270625", hallId: "hall-royal-garden-venue", customerId: "bcust-priya", userId: cust2Id, slotId: "slot-full-day", eventName: "Royal Lawn Destination Wedding", eventType: "Wedding", eventDate: "2027-01-25", start: 9 * 60, end: 22 * 60, slotLabel: "Full Day (9 AM – 10 PM)", guests: 760, status: "Confirmed", total: 119000, paid: 75000, notes: "Full lawn access with rain-backup lounge." },
  ];

  for (const j of jan2027Bookings) {
    const pending = Math.max(0, j.total - j.paid);
    const payStatus =
      j.paid >= j.total ? ("Paid" as const) : j.paid > 0 ? ("Partial" as const) : ("Unpaid" as const);
    hallBookings.push({
      id: j.id,
      bookingRef: j.ref,
      hallId: j.hallId,
      customerId: j.customerId,
      userId: j.userId,
      slotId: j.slotId,
      eventName: j.eventName,
      eventType: j.eventType,
      eventDate: j.eventDate,
      startMinute: j.start,
      endMinute: j.end,
      slotLabel: j.slotLabel,
      guestCount: j.guests,
      status: j.status,
      holdExpiresAt: null,
      totalAmount: j.total,
      advanceAmount: Math.round(j.total * 0.25),
      paidAmount: j.paid,
      pendingAmount: pending,
      paymentStatus: payStatus,
      notes: j.notes,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }

  // Blocked Dates (Owner-editable Holidays & Maintenance — shows LIGHT GREY #ECECEC)
  const janHolidays = [
    { dateKey: "2027-01-14", reason: "Makar Sankranti", blockType: "Holiday" as const },
    { dateKey: "2027-01-15", reason: "Pongal / Kanuma", blockType: "Holiday" as const },
    { dateKey: "2027-01-26", reason: "Republic Day", blockType: "Holiday" as const },
  ];
  const blockedDates = functionHalls.flatMap((h) =>
    janHolidays.map((hol) => ({
      id: `blk-${h.slug}-${hol.dateKey}`,
      hallId: h.id,
      dateKey: hol.dateKey,
      reason: hol.reason,
      blockType: hol.blockType,
      createdBy: ownerId,
      createdAt: nowIso,
    }))
  );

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

  // Add verified DEMO payments matching paid amounts on January 2027 sample bookings
  for (const j of jan2027Bookings) {
    if (j.paid > 0) {
      bookingPayments.push({
        id: `pay-${j.id}`,
        bookingId: j.id,
        customerId: j.customerId,
        amount: j.paid,
        paymentType: j.paid >= j.total ? "Balance" : "Advance",
        method: j.paid >= 90000 ? "Bank Transfer" : "UPI",
        referenceNo: `DEMO-${j.ref}`,
        status: "Verified",
        isDemo: true,
        recordedBy: ownerId,
        notes: `Illustrative demo payment for ${j.eventName}.`,
        paidAt: nowIso,
        createdAt: nowIso,
      });
    }
  }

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

export class StorageUnavailableError extends Error {
  public readonly code: "STORAGE_READONLY" | "DB_ERROR";
  constructor(code: "STORAGE_READONLY" | "DB_ERROR", message: string) {
    super(message);
    this.name = "StorageUnavailableError";
    this.code = code;
  }
}

function isReadOnlyFsError(err: unknown): boolean {
  const code = (err as { code?: string } | null)?.code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

function ensureDbFile(): GrandMomentsDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      const seed = buildSeedDatabase();
      fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
      return seed;
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const db = JSON.parse(raw) as GrandMomentsDatabase;
    return db;
  } catch (err) {
    if (isReadOnlyFsError(err)) {
      throw new StorageUnavailableError(
        "STORAGE_READONLY",
        "Local JSON storage (.data/grand-moments-db.json) cannot be created or written on a read-only serverless filesystem. Configure hosted Supabase PostgreSQL for production."
      );
    }
    throw new StorageUnavailableError(
      "DB_ERROR",
      "Failed to read local transactional database."
    );
  }
}

function saveDbAtomic(db: GrandMomentsDatabase): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${DB_PATH}.${makeId()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmpPath, DB_PATH);
  } catch (err) {
    if (isReadOnlyFsError(err)) {
      throw new StorageUnavailableError(
        "STORAGE_READONLY",
        "Local JSON storage is read-only in this serverless runtime. Configure hosted Supabase PostgreSQL for production."
      );
    }
    throw new StorageUnavailableError(
      "DB_ERROR",
      "Failed to persist local transactional database."
    );
  }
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
