import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Users,
  Maximize2,
  Snowflake,
  Car,
  UtensilsCrossed,
  Sparkles,
  ChefHat,
  BedDouble,
  CalendarCheck,
  MessageCircle,
  Phone,
  CheckCircle2,
  ArrowRight,
  Info,
} from "lucide-react";
import { HALLS, getHallBySlug } from "@/data/halls";
import { SITE_CONFIG } from "@/data/site";
import { HallGalleryClient } from "@/components/HallDetailClient";
import { HallCard } from "@/components/HallCard";
import { SectionHeading } from "@/components/SectionHeading";
import { AvailabilityCalendar } from "@/components/AvailabilityCalendar";

export function generateStaticParams() {
  return HALLS.map((hall) => ({ slug: hall.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hall = getHallBySlug(slug);
  if (!hall) return { title: "Venue Not Found" };
  return {
    title: `${hall.name} (${hall.capacityLabel})`,
    description: hall.shortDescription,
  };
}

export default async function HallDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hall = getHallBySlug(slug);

  if (!hall) {
    notFound();
  }

  const otherHalls = HALLS.filter((h) => h.slug !== hall.slug).slice(0, 3);

  const specs = [
    { icon: Users, label: "Seating Capacity", value: `${hall.capacityLabel} (${hall.floatingCapacity.toLocaleString("en-IN")} floating)` },
    { icon: Maximize2, label: "Hall Dimensions", value: `${hall.dimensions} · ${hall.areaSqFt}` },
    { icon: Sparkles, label: "Ceiling / Architecture", value: hall.ceilingHeight },
    { icon: Snowflake, label: "AC Availability", value: hall.acAvailability },
    { icon: Car, label: "Parking Capacity", value: hall.parkingCapacity },
    { icon: UtensilsCrossed, label: "Dining Facilities", value: hall.diningFacilities },
    { icon: Sparkles, label: "Stage Decoration Options", value: hall.stageOptions },
    { icon: ChefHat, label: "Catering Availability", value: hall.cateringAvailability },
    { icon: BedDouble, label: "Rooms & Accommodation", value: hall.rooms },
  ];

  const whatsappUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    `Hello Grand Moments! I would like to enquire about ${hall.name} (${hall.capacityLabel}). Please share availability and quotation details.`
  )}`;

  return (
    <div className="bg-[#F8F4ED] pt-24 sm:pt-28">
      {/* Top Breadcrumb Bar */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-4 pb-6">
        <Link
          href="/halls"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#7A5C27] hover:text-[#30251E] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to All Venues
        </Link>

        <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F3E9D4] border border-[#C6A15B]/35 px-3.5 py-1 text-[10.5px] uppercase tracking-[0.22em] text-[#7A5C27] font-medium mb-3">
              {hall.shortTag} · {hall.pricingTier}
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-medium text-[#30251E] leading-[1.08]">
              {hall.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl bg-[#FFF9F0] border border-[#C6A15B]/28 px-5 py-3">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-[#7C6A5C]">
                Sample Starting From
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-semibold text-[#30251E]">
                {hall.startingPriceLabel}
              </span>
            </div>
            <Link
              href={`/contact?hall=${hall.slug}#enquiry`}
              className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-4 text-sm font-medium"
            >
              <CalendarCheck className="w-4 h-4" />
              Enquire for This Hall
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Gallery + Description + Specs */}
          <div className="lg:col-span-8 space-y-10">
            <HallGalleryClient images={hall.gallery} />

            {/* Overview */}
            <div className="rounded-[1.75rem] bg-[#FFF9F0] border border-[#C6A15B]/25 p-7 sm:p-9 shadow-[0_14px_40px_-24px_rgba(48,37,30,0.16)]">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#7A5C27] font-medium mb-2">
                Venue Overview
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#30251E] mb-4">
                About {hall.name}
              </h2>
              <p className="text-sm sm:text-base text-[#5C4B3F] font-light leading-relaxed">
                {hall.fullDescription}
              </p>

              <div className="mt-6 pt-6 border-t border-[#C6A15B]/20">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#7A5C27] mb-3">
                  Ideal Event Types
                </p>
                <div className="flex flex-wrap gap-2">
                  {hall.suitableFor.map((ev) => (
                    <span
                      key={ev}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E9D4] border border-[#C6A15B]/30 px-4 py-1.5 text-xs font-medium text-[#30251E]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#9A7738]" />
                      {ev}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Specifications Grid */}
            <div className="rounded-[1.75rem] bg-[#FFF9F0] border border-[#C6A15B]/25 p-7 sm:p-9 shadow-[0_14px_40px_-24px_rgba(48,37,30,0.16)]">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#7A5C27] font-medium mb-2">
                Architectural Specs (Illustrative)
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#30251E] mb-6">
                Capacities &amp; Facilities
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {specs.map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div
                      key={spec.label}
                      className="rounded-2xl bg-[#F8F4ED] border border-[#C6A15B]/20 p-4 flex items-start gap-3.5"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#FFF9F0] border border-[#C6A15B]/30 flex items-center justify-center text-[#9A7738] shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#7C6A5C] font-medium">
                          {spec.label}
                        </p>
                        <p className="text-[13px] text-[#30251E] mt-1 leading-snug">
                          {spec.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Pricing + Booking Card */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="lg:sticky lg:top-28 space-y-6">
              <div className="rounded-[1.75rem] bg-[#30251E] text-[#FFF9F0] border border-[#C6A15B]/45 p-7 shadow-[0_24px_60px_-22px_rgba(29,21,16,0.5)]">
                <p className="text-[10.5px] uppercase tracking-[0.26em] text-[#E8D5B0] font-medium">
                  Illustrative Tariff Guide
                </p>
                <h3 className="font-serif text-2xl font-medium mt-1 mb-5">
                  Sample Slot Pricing
                </h3>

                <div className="space-y-3.5">
                  {hall.pricingBreakdown.map((tier) => (
                    <div
                      key={tier.label}
                      className="rounded-2xl bg-[#FFF9F0]/6 border border-[#E8D5B0]/18 p-4"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-medium text-sm text-[#FFF9F0]">
                          {tier.label}
                        </span>
                        <span className="font-serif text-xl text-[#E8D5B0]">
                          {tier.amount}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#E8D5B0]/80 mt-0.5">
                        {tier.duration}
                      </p>
                      <p className="text-[11.5px] text-[#EFE8DC]/75 font-light mt-1.5">
                        {tier.note}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-xl bg-[#C6A15B]/12 border border-[#E8D5B0]/25 p-3 flex gap-2.5 text-[11px] text-[#EFE8DC]/85 leading-relaxed">
                  <Info className="w-4 h-4 text-[#E8D5B0] shrink-0 mt-0.5" />
                  <span>
                    Sample rates only. Final quotes depend on event date, guest
                    count, AC usage, decor, and catering.
                  </span>
                </div>

                <div className="mt-6 space-y-2.5">
                  <a
                    href="#hall-availability"
                    className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-medium"
                  >
                    <CalendarCheck className="w-4 h-4" />
                    Check Date Availability
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1F7A53] text-[#FFF9F0] px-5 py-3 text-sm font-medium hover:bg-[#196645] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp About This Hall
                  </a>
                  <a
                    href={`tel:${SITE_CONFIG.phoneHref}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#E8D5B0]/30 text-[#FFF9F0] px-5 py-3 text-sm font-medium hover:bg-[#FFF9F0]/10 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#E8D5B0]" />
                    {SITE_CONFIG.phone}
                  </a>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFF9F0] border border-[#C6A15B]/25 p-6">
                <h4 className="font-serif text-lg font-medium text-[#30251E] mb-3">
                  Key Hall Highlights
                </h4>
                <ul className="space-y-2">
                  {hall.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 text-sm text-[#5C4B3F]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#C6A15B] shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Live Availability Calendar for This Hall */}
      <section
        id="hall-availability"
        className="py-20 bg-[#FAF7F2] border-t border-[#E8D8B5] scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            eyebrow="Date & Session Preview"
            title={`Check ${hall.name} Availability`}
            subtitle="Preview open dates and choose from 1-hour, 2-hour, 3-hour, half-day, or full-day sessions."
            className="mb-12"
          />
          <AvailabilityCalendar
            defaultHallSlug={hall.slug}
            lockHall
            title={hall.name}
            subtitle={`Select an open date to view available sessions for up to ${hall.capacityLabel}.`}
          />
        </div>
      </section>

      {/* Related Venues */}
      <section className="py-20 bg-[#EFE8DC]/75 border-t border-[#C6A15B]/20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <SectionHeading
              eyebrow="Explore Further"
              title="Other Signature Venues"
              align="left"
            />
            <Link
              href="/halls"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7A5C27] hover:text-[#30251E]"
            >
              View All 6 Halls
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {otherHalls.map((item) => (
              <HallCard key={item.slug} hall={item} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
