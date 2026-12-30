export type UserRole = "customer" | "owner";

export type BookingStatus =
  | "Pending"
  | "Temporarily Reserved"
  | "Confirmed"
  | "Rejected"
  | "Cancelled"
  | "Completed";

export type PaymentMethod =
  | "Cash"
  | "UPI"
  | "Bank Transfer"
  | "Online Gateway";

export type PaymentType = "Advance" | "Balance" | "Refund";

export type PaymentStatus =
  | "Unpaid"
  | "Partial"
  | "Paid"
  | "Refund Pending"
  | "Refunded";

export type PaymentRecordStatus = "Verified" | "Pending" | "Refunded";

export type CancellationStatus = "Requested" | "Approved" | "Rejected";

export type DateStatus = "available" | "partial" | "booked" | "blocked";

export type BlockType = "Holiday" | "Maintenance" | "Owner Reserved";

export type EnquiryStatus = "New" | "Contacted" | "Converted" | "Closed";

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  passwordHash: string; // scrypt salt:hash (never sent to client!)
  createdAt: string;
  updatedAt: string;
}

export interface SafeUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  verified: boolean;
}

export interface UserRoleRecord {
  id: string;
  userId: string;
  role: UserRole;
  verified: boolean;
  createdAt: string;
}

export interface FunctionHallRecord {
  id: string;
  slug: string;
  name: string;
  shortTag: string;
  capacity: number;
  floatingCapacity: number;
  dimensions: string;
  areaSqFt: string;
  ceilingHeight: string;
  acAvailability: string;
  parkingCapacity: string;
  diningFacilities: string;
  stageOptions: string;
  cateringAvailability: string;
  rooms: string;
  startingPrice: number;
  suitableFor: string[];
  highlights: string[];
  shortDescription: string;
  fullDescription: string;
  primaryImage: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface HallImageRecord {
  id: string;
  hallId: string;
  imageUrl: string;
  altText: string;
  caption: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface TimeSlotRecord {
  id: string;
  hallId: string | null; // null = applies to all halls
  name: string;
  durationLabel: string;
  startMinute: number; // e.g., 540 for 9:00 AM
  endMinute: number;   // e.g., 780 for 1:00 PM
  priceMultiplier: number;
  fixedPrice: number | null;
  isActive: boolean;
  sortOrder: number;
}

export interface BlockedDateRecord {
  id: string;
  hallId: string;
  dateKey: string; // YYYY-MM-DD
  reason: string;
  blockType: BlockType;
  createdBy: string;
  createdAt: string;
}

export interface BookingCustomerRecord {
  id: string;
  userId: string | null;
  fullName: string;
  phone: string;
  email: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface HallBookingRecord {
  id: string;
  bookingRef: string;
  hallId: string;
  customerId: string;
  userId: string;
  slotId: string | null;
  eventName: string;
  eventType: string;
  eventDate: string; // YYYY-MM-DD
  startMinute: number;
  endMinute: number;
  slotLabel: string;
  guestCount: number;
  status: BookingStatus;
  holdExpiresAt: string | null;
  totalAmount: number;
  advanceAmount: number;
  paidAmount: number;
  pendingAmount: number;
  paymentStatus: PaymentStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingStatusHistoryRecord {
  id: string;
  bookingId: string;
  previousStatus: BookingStatus | null;
  newStatus: BookingStatus;
  changedBy: string;
  changedByName: string;
  note: string;
  createdAt: string;
}

export interface BookingPaymentRecord {
  id: string;
  bookingId: string;
  customerId: string;
  amount: number;
  paymentType: PaymentType;
  method: PaymentMethod;
  referenceNo: string;
  status: PaymentRecordStatus;
  isDemo: boolean;
  recordedBy: string;
  notes: string;
  paidAt: string;
  createdAt: string;
}

export interface BookingCancellationRecord {
  id: string;
  bookingId: string;
  requestedBy: string;
  reason: string;
  policyTier: string;
  refundPercentage: number;
  refundAmount: number;
  status: CancellationStatus;
  adminNote: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface BookingEnquiryRecord {
  id: string;
  enquiryRef: string;
  customerName: string;
  phone: string;
  email: string;
  eventType: string;
  hallId: string | null;
  hallSlug: string;
  eventDate: string;
  guestCount: number;
  requirements: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface CancellationPolicyTier {
  daysBefore: number;
  refundPercent: number;
  label: string;
}

export interface OwnerSettingsRecord {
  businessName: string;
  holdDurationMinutes: number;
  defaultAdvancePercentage: number;
  taxRatePercent: number;
  currency: string;
  cancellationPolicy: CancellationPolicyTier[];
  contactPhone: string;
  contactEmail: string;
  address: string;
  updatedAt: string;
}

export interface GrandMomentsDatabase {
  profiles: Profile[];
  userRoles: UserRoleRecord[];
  functionHalls: FunctionHallRecord[];
  hallImages: HallImageRecord[];
  hallTimeSlots: TimeSlotRecord[];
  blockedDates: BlockedDateRecord[];
  bookingCustomers: BookingCustomerRecord[];
  hallBookings: HallBookingRecord[];
  bookingStatusHistory: BookingStatusHistoryRecord[];
  bookingPayments: BookingPaymentRecord[];
  bookingCancellations: BookingCancellationRecord[];
  bookingEnquiries: BookingEnquiryRecord[];
  ownerSettings: OwnerSettingsRecord;
}

export interface EnrichedBooking extends HallBookingRecord {
  hallName: string;
  hallSlug: string;
  hallImage: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  history: BookingStatusHistoryRecord[];
}

export interface ComputedSlotStatus {
  id: string;
  name: string;
  durationLabel: string;
  startMinute: number;
  endMinute: number;
  timingLabel: string;
  price: number;
  isAvailable: boolean;
  conflictReason: string | null;
  conflictStatus: BookingStatus | "Blocked" | null;
}

export interface ComputedDaySummary {
  dateKey: string;
  status: DateStatus;
  availableCount: number;
  bookedCount: number;
  totalSlots: number;
  blockedReason: string | null;
  blockType: BlockType | null;
  slots: ComputedSlotStatus[];
}

export interface RealtimeEventPayload {
  type:
    | "booking_changed"
    | "availability_changed"
    | "hall_changed"
    | "slot_changed"
    | "payment_changed"
    | "cancellation_changed"
    | "blocked_date_changed"
    | "enquiry_changed"
    | "settings_changed";
  hallId?: string;
  dateKey?: string;
  bookingId?: string;
  timestamp: string;
}
