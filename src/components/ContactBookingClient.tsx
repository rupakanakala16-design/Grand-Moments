"use client";

import { useState, Suspense } from "react";
import { AvailabilityCalendar, type AvailabilitySelection } from "./AvailabilityCalendar";
import { EnquiryForm } from "./EnquiryForm";

function FormSkeleton() {
  return (
    <div className="rounded-[2rem] bg-[#FFF9F0] border border-[#C6A15B]/25 p-10 h-[560px] animate-pulse" />
  );
}

export function ContactBookingClient({
  leftColumn,
}: {
  leftColumn: React.ReactNode;
}) {
  const [prefill, setPrefill] = useState<{
    hallSlug: string;
    dateKey: string;
    slotNote: string;
    nonce: number;
  } | null>(null);

  function handleCalendarProceed(selection: AvailabilitySelection) {
    setPrefill({
      hallSlug: selection.hallSlug,
      dateKey: selection.dateKey,
      slotNote: `Selected session: ${selection.slot.sessionLabel} (${selection.slot.durationLabel}, ${selection.slot.timing}). Illustrative estimate: ${selection.estimate}.`,
      nonce: Date.now(),
    });
    const el = document.getElementById("enquiry");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div className="space-y-16">
      {/* Luxury White & Gold Availability Calendar */}
      <div>
        <AvailabilityCalendar
          onProceed={handleCalendarProceed}
          title="Plan Your Visit & Date"
          subtitle="Choose your preferred hall, date, and session length — then apply it directly to your booking enquiry below."
        />
      </div>

      {/* Contact Details + Enquiry Form */}
      <div
        id="enquiry"
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 scroll-mt-28"
      >
        <div className="lg:col-span-5 space-y-6">{leftColumn}</div>
        <div className="lg:col-span-7">
          <Suspense fallback={<FormSkeleton />}>
            <EnquiryForm externalPrefill={prefill} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
