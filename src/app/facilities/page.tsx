import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SectionHeading } from "@/components/SectionHeading";
import { FacilityCard } from "@/components/FacilityCard";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/MotionPrimitives";
import { FACILITIES } from "@/data/content";

export const metadata: Metadata = {
  title: "Facilities & Amenities",
  description:
    "Explore world-class amenities at Grand Moments including chilled AC halls, 500-car valet parking, dining pavilions, bridal suites, CCTV security, and generator backup.",
};

export default function FacilitiesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Amenities & Infrastructure"
        title="Thoughtful Facilities Behind Every Flawless Event"
        subtitle="Seamless climate control, spacious valet parking, redundant power, luxury dressing suites, and curated dining wings built for peace of mind."
        image="/images/traditional-dining.jpg"
        imageAlt="Traditional South Indian wedding dining hall with teak columns and brass lamps"
        breadcrumb="Facilities"
      />

      {/* All 10 Facilities Grid */}
      <section className="py-20 sm:py-28 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            eyebrow="Signature Comforts"
            title="Ten Pillars of Venue Excellence"
            subtitle="Every hall reservation is supported by dependable infrastructure and attentive on-site hospitality crews."
            className="mb-14"
          />

          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FACILITIES.map((facility) => (
              <StaggerItem key={facility.id}>
                <FacilityCard facility={facility} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Visual Split Highlights */}
      <section className="py-20 sm:py-24 bg-[#EFE8DC]/75 border-y border-[#C6A15B]/18">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-20">
          {/* Dining Highlight */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <Reveal className="lg:col-span-6">
              <div className="relative aspect-[16/10] rounded-[2rem] overflow-hidden border border-[#C6A15B]/28 shadow-[0_22px_58px_-22px_rgba(48,37,30,0.25)]">
                <Image
                  src="/images/dining-banquet.jpg"
                  alt="Grand chandelier wedding dining hall with floral tables"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-6 space-y-5">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#7A5C27] font-medium">
                Culinary Hospitality
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#30251E]">
                Dedicated Dining Wings &amp; Live Culinary Pavilions
              </h2>
              <p className="text-sm sm:text-base text-[#5C4B3F] font-light leading-relaxed">
                Separate from the ceremonial seating so rituals stay calm and
                fragrant, our marble dining halls adapt effortlessly between
                traditional banana-leaf feasts, plated VIP dinners, and expansive
                multi-cuisine buffets for up to 800 guests at a time.
              </p>
              <ul className="space-y-2.5 text-sm text-[#30251E]">
                {[
                  "Separate pure vegetarian prep & service corridors",
                  "Dedicated live chaat, mocktail & dessert lawn counters",
                  "Direct kitchen truck loading bays & cold storage",
                ].map((pt) => (
                  <li key={pt} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C6A15B] shrink-0" />
                    {pt}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* Decor & Stage Highlight */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <Reveal delay={0.1} className="lg:col-span-6 order-2 lg:order-1 space-y-5">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#7A5C27] font-medium">
                Lighting &amp; Scenography
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#30251E]">
                Architectural Lighting &amp; Stage Rigging Ready
              </h2>
              <p className="text-sm sm:text-base text-[#5C4B3F] font-light leading-relaxed">
                Every ceiling dome and outdoor truss is engineered with
                concealed load points, clean power distribution, and warm 3000K
                DMX-controlled ambient lighting so florists and photographers
                achieve editorial perfection with minimal rig time.
              </p>
              <ul className="space-y-2.5 text-sm text-[#30251E]">
                {[
                  "Photography-friendly dimmable crystal chandeliers",
                  "Pre-installed fairy light & floral ceiling truss frames",
                  "Noise-isolated dual DG power backup with auto-switch",
                ].map((pt) => (
                  <li key={pt} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#C6A15B] shrink-0" />
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/halls"
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
                >
                  Inspect Our Halls
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact#enquiry"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/45 px-6 py-3 text-sm font-medium text-[#30251E] hover:bg-[#FFF9F0] transition-colors"
                >
                  <CalendarCheck className="w-4 h-4 text-[#9A7738]" />
                  Book a Site Visit
                </Link>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-6 order-1 lg:order-2">
              <div className="relative aspect-[16/10] rounded-[2rem] overflow-hidden border border-[#C6A15B]/28 shadow-[0_22px_58px_-22px_rgba(48,37,30,0.25)]">
                <Image
                  src="/images/outdoor-palace-lawn.jpg"
                  alt="Twilight outdoor courtyard wedding reception with warm candlelight"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
