import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { GalleryGrid } from "@/components/GalleryGrid";
import { Reveal } from "@/components/MotionPrimitives";

export const metadata: Metadata = {
  title: "Photo Gallery",
  description:
    "Browse curated wedding, decoration, luxury interior, dining, and outdoor reception photography across all Grand Moments venues.",
};

export default function GalleryPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Visual Showcase"
        title="Moments Captured in Gold & Ivory"
        subtitle="Explore our curated masonry gallery of Indian weddings, ornate mandapams, floral stage styling, banquet dining wings, and starlit lawns."
        image="/images/anniversary-celebration.jpg"
        imageAlt="Candlelit celebration table with fairy light curtain backdrop"
        breadcrumb="Photo Gallery"
      />

      <section className="py-20 sm:py-28 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <GalleryGrid />

          <Reveal className="mt-16 text-center">
            <p className="text-sm text-[#5C4B3F] font-light mb-5">
              Photographs represent illustrative styling inspirations across Grand
              Moments venues. Visit in person to experience lighting and scale.
            </p>
            <Link
              href="/contact#enquiry"
              className="btn-gold inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-medium"
            >
              <CalendarCheck className="w-4 h-4" />
              Schedule a Venue Walkthrough
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
