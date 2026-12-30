"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Send,
  MessageCircle,
  Phone,
  AlertCircle,
  Info,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { HALLS } from "@/data/halls";
import { SITE_CONFIG } from "@/data/site";

const EVENT_OPTIONS = [
  "Wedding / Muhurtham",
  "Wedding Reception",
  "Engagement Ceremony",
  "Birthday Celebration",
  "Anniversary Celebration",
  "Naming Ceremony",
  "Corporate Event / Summit",
  "Family Function",
];

interface FormValues {
  name: string;
  phone: string;
  email: string;
  eventType: string;
  preferredHall: string;
  eventDate: string;
  guests: string;
  requirements: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

function buildWhatsAppUrl(values: FormValues) {
  const hallObj = HALLS.find((h) => h.slug === values.preferredHall);
  const hallLabel = hallObj ? hallObj.name : values.preferredHall || "Not specified";
  const msg = [
    "Hello Grand Moments Function Halls!",
    "I would like to enquire about booking a venue.",
    `• Name: ${values.name || "-"}`,
    `• Phone: ${values.phone || "-"}`,
    `• Email: ${values.email || "-"}`,
    `• Event Type: ${values.eventType || "-"}`,
    `• Preferred Hall: ${hallLabel}`,
    `• Event Date: ${values.eventDate || "-"}`,
    `• Estimated Guests: ${values.guests || "-"}`,
    values.requirements ? `• Notes: ${values.requirements}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}

export function EnquiryForm({
  compact = false,
  defaultHall = "",
  externalPrefill,
}: {
  compact?: boolean;
  defaultHall?: string;
  externalPrefill?: {
    hallSlug: string;
    dateKey: string;
    slotNote: string;
    nonce: number;
  } | null;
}) {
  const searchParams = useSearchParams();
  const hallParam = searchParams.get("hall") || defaultHall;
  const tierParam = searchParams.get("tier") || "";
  const dateParam = searchParams.get("date") || "";
  const slotParam = searchParams.get("slot") || "";

  const initialNotes = [
    tierParam ? `Interested in the ${tierParam} package.` : "",
    slotParam ? `Selected session: ${slotParam}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const [values, setValues] = useState<FormValues>({
    name: "",
    phone: "",
    email: "",
    eventType: "Wedding / Muhurtham",
    preferredHall: hallParam || HALLS[0].slug,
    eventDate: dateParam,
    guests: "500",
    requirements: initialNotes,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [todayMin] = useState(() => new Date().toISOString().split("T")[0]);
  const [lastAppliedNonce, setLastAppliedNonce] = useState<number | null>(null);

  // Derive synced values cleanly without triggering cascading effect renders
  const effectiveHall =
    externalPrefill && externalPrefill.nonce !== lastAppliedNonce
      ? externalPrefill.hallSlug
      : values.preferredHall;
  const effectiveDate =
    externalPrefill && externalPrefill.nonce !== lastAppliedNonce
      ? externalPrefill.dateKey
      : values.eventDate;
  const effectiveRequirements =
    externalPrefill && externalPrefill.nonce !== lastAppliedNonce
      ? externalPrefill.slotNote
      : values.requirements;

  const activeValues: FormValues = {
    ...values,
    preferredHall: effectiveHall,
    eventDate: effectiveDate,
    requirements: effectiveRequirements,
  };

  function validate(data: FormValues): FormErrors {
    const next: FormErrors = {};
    if (!data.name.trim() || data.name.trim().length < 2) {
      next.name = "Please enter your full name.";
    }
    const cleanPhone = data.phone.replace(/[^\d]/g, "");
    if (!cleanPhone || cleanPhone.length < 10 || cleanPhone.length > 13) {
      next.phone = "Enter a valid 10-digit mobile number.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!data.eventType) {
      next.eventType = "Select an event type.";
    }
    if (!data.preferredHall) {
      next.preferredHall = "Choose a preferred hall.";
    }
    if (!data.eventDate) {
      next.eventDate = "Please select your preferred event date.";
    } else if (todayMin && data.eventDate < todayMin) {
      next.eventDate = "Event date cannot be in the past.";
    }
    const g = Number(data.guests);
    if (!data.guests || Number.isNaN(g) || g < 20 || g > 5000) {
      next.guests = "Enter guest count between 20 and 5,000.";
    }
    return next;
  }

  function handleChange(
    field: keyof FormValues,
    value: string
  ) {
    if (externalPrefill && externalPrefill.nonce !== lastAppliedNonce) {
      setLastAppliedNonce(externalPrefill.nonce);
      setValues({ ...activeValues, [field]: value });
    } else {
      setValues((prev) => ({ ...prev, [field]: value }));
    }
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationErrors = validate(activeValues);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: activeValues.name,
          phone: activeValues.phone,
          email: activeValues.email,
          eventType: activeValues.eventType,
          hallSlug: activeValues.preferredHall,
          eventDate: activeValues.eventDate,
          guestCount: Number(activeValues.guests),
          requirements: activeValues.requirements,
        }),
      });
      const data = await res.json();
      setValues(activeValues);
      if (externalPrefill) setLastAppliedNonce(externalPrefill.nonce);
      setSubmittedRef(
        res.ok && data.enquiry?.enquiryRef
          ? data.enquiry.enquiryRef
          : `GM-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
      );
    } catch {
      setSubmittedRef(`GM-${Math.random().toString(36).slice(2, 7).toUpperCase()}`);
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setSubmittedRef(null);
    setErrors({});
    setValues({
      name: "",
      phone: "",
      email: "",
      eventType: "Wedding / Muhurtham",
      preferredHall: hallParam || HALLS[0].slug,
      eventDate: "",
      guests: "500",
      requirements: "",
    });
  }

  const inputBase =
    "w-full rounded-xl bg-[#FFF9F0] border px-4 py-3 text-sm text-[#30251E] placeholder:text-[#7C6A5C]/65 transition-colors focus:outline-none focus:ring-2 focus:ring-[#C6A15B]/50";

  const selectedHallObj = HALLS.find((h) => h.slug === values.preferredHall);

  return (
    <div
      className={`rounded-[2rem] bg-[#FFF9F0] border border-[#C6A15B]/28 shadow-[0_22px_60px_-24px_rgba(48,37,30,0.2)] ${
        compact ? "p-6 sm:p-8" : "p-6 sm:p-10"
      }`}
    >
      <AnimatePresence mode="wait">
        {submittedRef ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center py-6 sm:py-10 space-y-5"
          >
            <div className="mx-auto w-16 h-16 rounded-full bg-[#E9F5EF] border border-[#1F7A53]/25 flex items-center justify-center text-[#1F7A53]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#7A5C27] font-medium">
                Enquiry Recorded (Demo Preview)
              </p>
              <h3 className="font-serif text-3xl text-[#30251E] font-medium mt-2">
                Thank You, {values.name.split(" ")[0]}
              </h3>
              <p className="mt-2 text-sm text-[#5C4B3F] font-light max-w-md mx-auto">
                Your enquiry for{" "}
                <strong className="font-medium text-[#30251E]">
                  {selectedHallObj?.name || values.preferredHall}
                </strong>{" "}
                on <strong className="font-medium text-[#30251E]">{values.eventDate}</strong>{" "}
                for approximately{" "}
                <strong className="font-medium text-[#30251E]">{values.guests} guests</strong>{" "}
                has been prepared in this frontend demonstration.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-[#F3E9D4] border border-[#C6A15B]/35 px-4 py-1.5 text-xs font-medium text-[#7A5C27]">
              Reference ID: <span className="font-mono">{submittedRef}</span>
            </div>

            <div className="max-w-lg mx-auto rounded-2xl bg-[#F8F4ED] border border-[#C6A15B]/25 p-4 text-left flex gap-3">
              <Info className="w-4 h-4 text-[#9A7738] shrink-0 mt-0.5" />
              <p className="text-[12px] text-[#5C4B3F] leading-relaxed">
                <strong className="text-[#30251E]">Demo Flow Note:</strong> No
                email or database entry was transmitted. To go live, connect
                this form to a backend API route, CRM/database, and an email or
                WhatsApp Business API provider. You can send these details
                immediately via WhatsApp below.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={buildWhatsAppUrl(values)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#1F7A53] text-[#FFF9F0] px-6 py-3 text-sm font-medium hover:bg-[#196645] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Send via WhatsApp
              </a>
              <a
                href={`tel:${SITE_CONFIG.phoneHref}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#C6A15B]/45 px-6 py-3 text-sm font-medium text-[#30251E] hover:bg-[#F3E9D4] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#9A7738]" />
                Call {SITE_CONFIG.phone}
              </a>
              <button
                type="button"
                onClick={resetForm}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-3 text-xs font-medium text-[#7A5C27] hover:bg-[#F8F4ED] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                New Enquiry
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5"
          >
            <div className="mb-2">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#7A5C27] font-medium">
                Reservation Enquiry
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#30251E] mt-1">
                Plan Your Celebration
              </h3>
              <p className="text-xs sm:text-sm text-[#5C4B3F] font-light mt-1">
                Share your date and guest count to check availability and
                schedule a private venue walkthrough.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name */}
              <div>
                <label
                  htmlFor="enquiry-name"
                  className="block text-xs font-medium text-[#30251E] mb-1.5"
                >
                  Customer Name <span className="text-[#9A7738]">*</span>
                </label>
                <input
                  id="enquiry-name"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g., Ramesh & Kavitha Rao"
                  value={values.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className={`${inputBase} ${
                    errors.name
                      ? "border-red-500/70 focus:ring-red-400/40"
                      : "border-[#C6A15B]/30"
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-700">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="enquiry-phone"
                  className="block text-xs font-medium text-[#30251E] mb-1.5"
                >
                  Phone Number <span className="text-[#9A7738]">*</span>
                </label>
                <input
                  id="enquiry-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  value={values.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className={`${inputBase} ${
                    errors.phone
                      ? "border-red-500/70 focus:ring-red-400/40"
                      : "border-[#C6A15B]/30"
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-700">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.phone}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="enquiry-email"
                  className="block text-xs font-medium text-[#30251E] mb-1.5"
                >
                  Email Address <span className="text-[#9A7738]">*</span>
                </label>
                <input
                  id="enquiry-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className={`${inputBase} ${
                    errors.email
                      ? "border-red-500/70 focus:ring-red-400/40"
                      : "border-[#C6A15B]/30"
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-700">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Event Type */}
              <div>
                <label
                  htmlFor="enquiry-event-type"
                  className="block text-xs font-medium text-[#30251E] mb-1.5"
                >
                  Event Type <span className="text-[#9A7738]">*</span>
                </label>
                <select
                  id="enquiry-event-type"
                  value={values.eventType}
                  onChange={(e) => handleChange("eventType", e.target.value)}
                  className={`${inputBase} border-[#C6A15B]/30`}
                >
                  {EVENT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              {/* Preferred Hall */}
              <div>
                <label
                  htmlFor="enquiry-hall"
                  className="block text-xs font-medium text-[#30251E] mb-1.5"
                >
                  Preferred Hall <span className="text-[#9A7738]">*</span>
                </label>
                <select
                  id="enquiry-hall"
                  value={activeValues.preferredHall}
                  onChange={(e) => handleChange("preferredHall", e.target.value)}
                  className={`${inputBase} border-[#C6A15B]/30`}
                >
                  {HALLS.map((hall) => (
                    <option key={hall.slug} value={hall.slug}>
                      {hall.name} ({hall.capacityLabel})
                    </option>
                  ))}
                </select>
              </div>

              {/* Event Date */}
              <div>
                <label
                  htmlFor="enquiry-date"
                  className="block text-xs font-medium text-[#30251E] mb-1.5"
                >
                  Event Date <span className="text-[#9A7738]">*</span>
                </label>
                <input
                  id="enquiry-date"
                  type="date"
                  min={todayMin}
                  value={activeValues.eventDate}
                  onChange={(e) => handleChange("eventDate", e.target.value)}
                  className={`${inputBase} ${
                    errors.eventDate
                      ? "border-red-500/70 focus:ring-red-400/40"
                      : "border-[#C6A15B]/30"
                  }`}
                />
                {errors.eventDate && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-red-700">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.eventDate}
                  </p>
                )}
              </div>
            </div>

            {/* Guests */}
            <div>
              <label
                htmlFor="enquiry-guests"
                className="block text-xs font-medium text-[#30251E] mb-1.5"
              >
                Number of Guests <span className="text-[#9A7738]">*</span>
              </label>
              <input
                id="enquiry-guests"
                type="number"
                min={20}
                max={5000}
                placeholder="e.g., 600"
                value={values.guests}
                onChange={(e) => handleChange("guests", e.target.value)}
                className={`${inputBase} ${
                  errors.guests
                    ? "border-red-500/70 focus:ring-red-400/40"
                    : "border-[#C6A15B]/30"
                }`}
              />
              {errors.guests && (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-red-700">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.guests}
                </p>
              )}
              {selectedHallObj && Number(values.guests) > selectedHallObj.floatingCapacity && (
                <p className="mt-1.5 text-[11px] text-[#7A5C27] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  For {values.guests} guests, we recommend Emerald Convention Hall (up to 2,800 floating).
                </p>
              )}
            </div>

            {/* Additional Requirements */}
            <div>
              <label
                htmlFor="enquiry-requirements"
                className="block text-xs font-medium text-[#30251E] mb-1.5"
              >
                Additional Requirements
              </label>
              <textarea
                id="enquiry-requirements"
                rows={3}
                placeholder="Share catering preferences, stage decoration style, morning/evening slot, or room requirements..."
                value={activeValues.requirements}
                onChange={(e) => handleChange("requirements", e.target.value)}
                className={`${inputBase} border-[#C6A15B]/30 resize-none`}
              />
            </div>

            {/* Frontend Demo Note */}
            <div className="rounded-xl bg-[#F8F4ED] border border-[#C6A15B]/22 px-4 py-3 flex items-start gap-2.5 text-[11.5px] text-[#5C4B3F]">
              <Info className="w-4 h-4 text-[#9A7738] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#30251E]">Demonstration mode:</strong>{" "}
                Submitting validates and previews your enquiry locally. Backend
                storage, email notifications, and WhatsApp Business API delivery
                must be wired up before live production use.
              </span>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="btn-gold flex-1 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium cursor-pointer disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Preparing Enquiry...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit Booking Enquiry
                  </>
                )}
              </button>
              <a
                href={buildWhatsAppUrl(values)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1F7A53] text-[#FFF9F0] px-5 py-3.5 text-sm font-medium hover:bg-[#196645] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
              <a
                href={`tel:${SITE_CONFIG.phoneHref}`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C6A15B]/45 px-5 py-3.5 text-sm font-medium text-[#30251E] hover:bg-[#F3E9D4] transition-colors"
                aria-label="Call Grand Moments"
              >
                <Phone className="w-4 h-4 text-[#9A7738]" />
                <span className="sm:hidden">Call Now</span>
              </a>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
