import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { HallsFilterClient } from "@/components/HallsFilterClient";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Our Halls & Venues",
  description:
    "Explore six unique luxury function halls and outdoor wedding venues at Grand Moments — accommodating 300 to 2,000+ guests.",
};

export default function HallsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Function Hall Gallery"
        title="Signature Venues for Every Guest Scale"
        subtitle="Six distinct architectural settings — from sunlit 300-guest boutique halls to a 2,000-guest convention arena and an open-air night garden."
        image="/images/emerald-convention-hall.jpg"
        imageAlt="Emerald Convention Hall vast column-free luxury venue"
        breadcrumb="Our Halls"
      />

      <section className="py-20 sm:py-28 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <HallsFilterClient />

          <Reveal className="mt-16 rounded-[2rem] glass-light p-8 sm:p-10 text-center max-w-4xl mx-auto shadow-[0_18px_48px_-24px_rgba(48,37,30,0.18)]">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#7A5C27] font-medium mb-2">
              Need Guidance Choosing?
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#30251E]">
              Unsure Which Venue Fits Your Celebration Best?
            </h2>
            <p className="mt-2.5 text-sm text-[#5C4B3F] font-light max-w-xl mx-auto">
              Tell us your expected guest count, ritual schedule, and lighting
              preference. Our hospitality team will recommend the ideal hall
              combination and arrange a personal walkthrough.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/contact#enquiry"
                className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium"
              >
                Speak With Event Desk
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/45 px-7 py-3.5 text-sm font-medium text-[#30251E] hover:bg-[#FFF9F0] transition-colors"
              >
                Compare Sample Pricing
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
