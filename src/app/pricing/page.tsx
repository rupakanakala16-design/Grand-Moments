import type { Metadata } from "next";
import Link from "next/link";
import { Check, Info, ArrowRight, CalendarCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SectionHeading } from "@/components/SectionHeading";
import { PricingFaq } from "@/components/PricingFaq";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/MotionPrimitives";
import { PRICING_TIERS } from "@/data/content";
import { HALLS } from "@/data/halls";

export const metadata: Metadata = {
  title: "Sample Pricing & Packages",
  description:
    "View illustrative venue starting tariffs for Mini Hall, Banquet Hall, Premium Hall, and Grand Convention Hall at Grand Moments.",
};

export default function PricingPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Illustrative Packages"
        title="Transparent Starting Tariffs for Every Scale"
        subtitle="Explore indicative sample packages designed to help families plan their celebration budget before requesting a personalized date quote."
        image="/images/crystal-banquet-hall.jpg"
        imageAlt="Crystal Banquet Hall dressed in champagne gold linens"
        breadcrumb="Pricing"
      />

      <section className="py-20 sm:py-28 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Illustrative Banner */}
          <Reveal className="max-w-4xl mx-auto mb-14 rounded-2xl bg-[#F3E9D4]/80 border border-[#C6A15B]/40 p-5 flex items-start gap-3.5">
            <Info className="w-5 h-5 text-[#7A5C27] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#30251E] leading-relaxed">
              <strong>Illustrative Pricing Notice:</strong> All figures listed
              below are sample demonstration rates. Final quotations depend on
              the event date (muhurtham/peak weekends), guest count, booking
              duration, AC hours, floral decoration, catering, and room
              requirements.
            </p>
          </Reveal>

          {/* 4 Tier Cards */}
          <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {PRICING_TIERS.map((tier) => (
              <StaggerItem key={tier.id}>
                <div
                  className={`relative flex flex-col h-full rounded-[2rem] p-7 border transition-all duration-400 hover:-translate-y-1 ${
                    tier.badge
                      ? "bg-[#30251E] text-[#FFF9F0] border-[#C6A15B] shadow-[0_26px_65px_-20px_rgba(48,37,30,0.5)]"
                      : "bg-[#FFF9F0] text-[#30251E] border-[#C6A15B]/28 shadow-[0_14px_42px_-22px_rgba(48,37,30,0.18)]"
                  }`}
                >
                  {tier.badge && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#D3B06B] to-[#9A7738] px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FFF9F0] shadow-md whitespace-nowrap">
                      {tier.badge}
                    </span>
                  )}

                  <div>
                    <p
                      className={`text-[10.5px] uppercase tracking-[0.22em] font-medium ${
                        tier.badge ? "text-[#E8D5B0]" : "text-[#7A5C27]"
                      }`}
                    >
                      {tier.capacity}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-[1.7rem] font-medium mt-1">
                      {tier.name}
                    </h2>
                    <p
                      className={`text-xs mt-1 ${
                        tier.badge ? "text-[#EFE8DC]/75" : "text-[#7C6A5C]"
                      }`}
                    >
                      {tier.hallExample} · {tier.duration}
                    </p>
                  </div>

                  <div className="my-5 py-4 border-y border-[#C6A15B]/25">
                    <span
                      className={`text-[10px] uppercase tracking-[0.2em] block ${
                        tier.badge ? "text-[#E8D5B0]" : "text-[#7C6A5C]"
                      }`}
                    >
                      Starting from
                    </span>
                    <span className="font-serif text-4xl font-semibold">
                      {tier.price}
                    </span>
                  </div>

                  <p
                    className={`text-[13px] font-light leading-relaxed mb-5 ${
                      tier.badge ? "text-[#EFE8DC]/85" : "text-[#5C4B3F]"
                    }`}
                  >
                    {tier.description}
                  </p>

                  <ul className="space-y-2.5 mb-7 flex-1">
                    {tier.features.map((feat) => (
                      <li
                        key={feat}
                        className={`flex items-start gap-2.5 text-[12.5px] leading-snug ${
                          tier.badge ? "text-[#EFE8DC]/90" : "text-[#30251E]"
                        }`}
                      >
                        <Check className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-2 mt-auto">
                    <Link
                      href={`/contact?hall=${tier.hallSlug}&tier=${encodeURIComponent(
                        tier.name
                      )}#enquiry`}
                      className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-medium transition-colors ${
                        tier.badge
                          ? "btn-gold"
                          : "bg-[#30251E] text-[#FFF9F0] hover:bg-[#49382E]"
                      }`}
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      Check Availability
                    </Link>
                    <Link
                      href={`/halls/${tier.hallSlug}`}
                      className={`w-full inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2 text-[11.5px] font-medium transition-colors ${
                        tier.badge
                          ? "text-[#E8D5B0] hover:text-[#FFF9F0]"
                          : "text-[#7A5C27] hover:text-[#30251E]"
                      }`}
                    >
                      View Hall Details
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Venue Comparison Table */}
          <div className="mt-20">
            <SectionHeading
              eyebrow="Quick Comparison"
              title="All Six Venues at a Glance"
              className="mb-10"
            />
            <Reveal className="overflow-x-auto rounded-[1.75rem] border border-[#C6A15B]/28 bg-[#FFF9F0] shadow-[0_14px_42px_-24px_rgba(48,37,30,0.18)]">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[#EFE8DC] border-b border-[#C6A15B]/25 text-[11px] uppercase tracking-[0.2em] text-[#7A5C27]">
                  <tr>
                    <th className="py-4 px-6 font-medium">Venue</th>
                    <th className="py-4 px-4 font-medium">Seating</th>
                    <th className="py-4 px-4 font-medium">Dimensions</th>
                    <th className="py-4 px-4 font-medium">Parking</th>
                    <th className="py-4 px-4 font-medium">Starting Tariff*</th>
                    <th className="py-4 px-6 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C6A15B]/15">
                  {HALLS.map((h) => (
                    <tr
                      key={h.slug}
                      className="hover:bg-[#F8F4ED]/70 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <Link
                          href={`/halls/${h.slug}`}
                          className="font-serif text-base font-medium text-[#30251E] hover:text-[#7A5C27]"
                        >
                          {h.name}
                        </Link>
                        <p className="text-[11px] text-[#7C6A5C]">{h.shortTag}</p>
                      </td>
                      <td className="py-4 px-4 text-[#30251E]">
                        {h.capacityLabel}
                      </td>
                      <td className="py-4 px-4 text-[#5C4B3F]">
                        {h.dimensions}
                      </td>
                      <td className="py-4 px-4 text-[#5C4B3F]">
                        {h.parkingCapacity.split("+")[0]}
                      </td>
                      <td className="py-4 px-4 font-serif text-lg font-semibold text-[#7A5C27]">
                        {h.startingPriceLabel}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link
                          href={`/contact?hall=${h.slug}#enquiry`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#C6A15B]/45 px-4 py-1.5 text-xs font-medium text-[#30251E] hover:bg-[#F3E9D4] transition-colors"
                        >
                          Enquire
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
            <p className="mt-3 text-[11.5px] text-[#7C6A5C] text-right">
              *All sample tariffs exclude applicable taxes, custom floral decor, and catering.
            </p>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 sm:py-24 bg-[#EFE8DC]/75 border-t border-[#C6A15B]/18">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            eyebrow="Booking Guidance"
            title="Frequently Asked Questions"
            className="mb-12"
          />
          <PricingFaq />
        </div>
      </section>
    </div>
  );
}
