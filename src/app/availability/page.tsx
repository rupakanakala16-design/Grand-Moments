import type { Metadata } from "next";
import Link from "next/link";
import { Clock, CalendarDays, Sparkles, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { AvailabilityCalendar } from "@/components/AvailabilityCalendar";
import { Reveal } from "@/components/MotionPrimitives";
import { SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "Availability Calendar",
  description:
    "Check live sample availability and reserve 1-hour, 2-hour, 3-hour, half-day, or full-day sessions across all Grand Moments luxury function halls.",
};

const UPCOMING_WINDOWS = [
  {
    title: "Early Muhurtham Season",
    date: "Jan – Feb 2027",
    detail: "Peak morning auspicious dates filling early for Royal Celebration Hall.",
  },
  {
    title: "Evening Lawn Reception Window",
    date: "Fri – Sun · 04:30 PM – 10:30 PM",
    detail: "Starlit fairy-light canopy available at Royal Garden Venue.",
  },
  {
    title: "Private Walkthrough Hours",
    date: "Daily · 09:00 AM – 09:00 PM",
    detail: "Complimentary guided tours with our hospitality concierge team.",
  },
];

export default function AvailabilityPage() {
  return (
    <div className="bg-[#FAF7F2]">
      <PageHeader
        eyebrow="Live Schedule Preview"
        title="Plan Your Celebration Date"
        subtitle="Browse available dates, compare 1-hour through full-day sessions, and prepare your reservation enquiry in a few calm clicks."
        image="/images/pearl-mini-hall.jpg"
        imageAlt="Warm ivory luxury function hall illuminated for events"
        breadcrumb="Availability"
      />

      <section className="py-16 sm:py-24 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <AvailabilityCalendar />

          {/* Calm editorial schedule strip inspired by luxury reservation layouts */}
          <Reveal className="mt-14 rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-8 sm:p-10 shadow-[0_20px_55px_-28px_rgba(48,37,30,0.14)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <p className="text-[10.5px] uppercase tracking-[0.28em] text-[#9A7738] font-medium mb-2">
                  Visiting Hours &amp; Advisory
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#30251E] leading-tight">
                  Opening Hours{" "}
                  <span className="italic text-[#C6A15B]">&amp; Bookings</span>
                </h2>
                <p className="mt-3 text-sm text-[#5C4B3F] font-light leading-relaxed">
                  Our venue desk welcomes families daily for guided walkthroughs,
                  floor-plan styling sessions, and tentative date holds.
                </p>

                <div className="mt-6 flex items-start gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#FFFDF8] border border-[#E8D8B5] flex items-center justify-center text-[#C6A15B] shrink-0">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div className="text-sm text-[#5C4B3F] space-y-1">
                    <p className="font-serif text-base text-[#30251E]">
                      Daily Schedule (Demo)
                    </p>
                    <p>{SITE_CONFIG.hours}</p>
                    <p className="text-xs text-[#7C6A5C]">
                      Evening events run up to 11:00 PM subject to local guidelines.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 lg:border-l lg:border-[#E8D8B5] lg:pl-10 space-y-5">
                <div className="flex items-center gap-2.5 text-[#30251E]">
                  <span className="w-9 h-9 rounded-full bg-[#FFFDF8] border border-[#E8D8B5] flex items-center justify-center text-[#C6A15B]">
                    <CalendarDays className="w-4 h-4" />
                  </span>
                  <h3 className="font-serif text-xl font-medium">
                    Seasonal Availability Highlights
                  </h3>
                </div>

                <div className="divide-y divide-[#E8D8B5]/80">
                  {UPCOMING_WINDOWS.map((item) => (
                    <div key={item.title} className="py-4 first:pt-1 last:pb-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-serif text-lg text-[#30251E]">
                          {item.title}
                        </p>
                        <span className="text-xs font-medium text-[#9A7738]">
                          {item.date}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#7C6A5C] font-light mt-1">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A5C27] hover:text-[#30251E] underline underline-offset-4"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C6A15B]" />
                    View Sample Pricing Tiers
                  </Link>
                  <Link
                    href="/halls"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A5C27] hover:text-[#30251E] underline underline-offset-4"
                  >
                    Compare All 6 Halls
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
