import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  Target,
  HeartHandshake,
  Sparkles,
  ArrowRight,
  CalendarCheck,
  Check,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/MotionPrimitives";
import { WHY_CHOOSE_US } from "@/data/content";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the story, vision, mission, and gracious hospitality heritage behind Grand Moments Function Halls.",
};

const MILESTONES = [
  {
    year: "2011",
    title: "The Founding Vision",
    text: "Born from a family aspiration to bring palace-grade warmth, acoustic grace, and seamless hospitality to Visakhapatnam's most sacred celebrations.",
  },
  {
    year: "2015",
    title: "Opening of Royal Celebration Hall",
    text: "Introduced our heritage South Indian temple-inspired mandapam hall with dedicated traditional banana-leaf dining pavilions.",
  },
  {
    year: "2019",
    title: "Grand Palace & Pearl Boutique Wings",
    text: "Expanded to serve both 1,500-guest ivory chandelier receptions and intimate 300-guest naming ceremonies and milestone birthdays.",
  },
  {
    year: "2024",
    title: "Emerald Arena & Royal Garden Lawn",
    text: "Unveiled a 19,250 sq. ft. column-free convention venue alongside an illuminated open-air wedding lawn under a starlit floral canopy.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Our Heritage"
        title="Where Hospitality Meets Architectural Grace"
        subtitle="Built for families who cherish tradition, beauty, and effortless comfort — creating landmark venues where generations gather with pride."
        image="/images/grand-palace-hall.jpg"
        imageAlt="Grand Moments luxury wedding hall interior"
        breadcrumb="About Us"
      />

      {/* Our Story */}
      <section className="py-20 sm:py-28 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <Reveal className="lg:col-span-6 space-y-6">
              <SectionHeading
                eyebrow="Our Story"
                title="Crafted to Honour Life's Most Sacred Milestones"
                align="left"
              />
              <p className="text-sm sm:text-base text-[#5C4B3F] font-light leading-relaxed">
                In Indian culture, a celebration is never merely a gathering — it
                is the coming together of two lineages, lifelong friendships, and
                prayers shared beneath one roof. Grand Moments was founded with a
                singular promise: to build venues that feel as deeply welcoming as
                they are architecturally unforgettable.
              </p>
              <p className="text-sm sm:text-base text-[#5C4B3F] font-light leading-relaxed">
                Every corridor, ceiling dome, bridal suite, and dining wing inside
                our MVP Colony estate in Visakhapatnam has been shaped around how
                real Indian families host. Wide ceremonial aisles, homam-safe
                ventilation, separate vegetarian and multi-cuisine kitchens, and
                dedicated rooms for elders ensure calm dignity at every hour.
              </p>
              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#C6A15B]/25">
                {[
                  { value: "1,800+", label: "Events Hosted" },
                  { value: "6", label: "Unique Venues" },
                  { value: "4.9 / 5", label: "Demo Guest Rating" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="font-serif text-2xl sm:text-3xl font-medium text-[#7A5C27]">
                      {stat.value}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#7C6A5C] mt-1">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.12} className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="relative aspect-[3/4] rounded-[1.75rem] overflow-hidden border border-[#C6A15B]/28 shadow-[0_20px_50px_-22px_rgba(48,37,30,0.24)] mt-8">
                <Image
                  src="/images/traditional-dining.jpg"
                  alt="Traditional South Indian wedding dining pavilion"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[3/4] rounded-[1.75rem] overflow-hidden border border-[#C6A15B]/28 shadow-[0_20px_50px_-22px_rgba(48,37,30,0.24)]">
                <Image
                  src="/images/anniversary-celebration.jpg"
                  alt="Candlelit imperial banquet celebration"
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-20 sm:py-24 bg-[#EFE8DC]/75 border-y border-[#C6A15B]/18">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {[
              {
                icon: Eye,
                eyebrow: "Looking Ahead",
                title: "Our Vision",
                text: "To be South India's benchmark destination for refined event hospitality — celebrated for iconic architecture, spotless upkeep, and heartfelt service across every scale of celebration.",
              },
              {
                icon: Target,
                eyebrow: "Daily Purpose",
                title: "Our Mission",
                text: "To free hosting families from logistical stress by uniting versatile luxury venues, dependable infrastructure, transparent guidance, and poised on-site execution under one roof.",
              },
              {
                icon: HeartHandshake,
                eyebrow: "Atithi Devo Bhava",
                title: "Our Hospitality",
                text: "From greeting arriving grandparents at the portico to ensuring late-night reception kitchens run seamlessly, our crew honours every guest with quiet attentiveness and respect.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <StaggerItem key={card.title}>
                  <div className="h-full rounded-[1.75rem] bg-[#FFF9F0] border border-[#C6A15B]/25 p-8 shadow-[0_14px_42px_-24px_rgba(48,37,30,0.2)]">
                    <div className="w-12 h-12 rounded-2xl bg-[#F3E9D4] border border-[#C6A15B]/30 flex items-center justify-center text-[#9A7738] mb-5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-[10.5px] uppercase tracking-[0.24em] text-[#9A7738] font-medium">
                      {card.eyebrow}
                    </p>
                    <h3 className="font-serif text-2xl font-medium text-[#30251E] mt-1 mb-3">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[#5C4B3F] font-light leading-relaxed">
                      {card.text}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* Hospitality Detail Split */}
      <section className="py-20 sm:py-28 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal className="lg:col-span-5">
              <div className="relative aspect-[4/3.2] rounded-[2rem] overflow-hidden border border-[#C6A15B]/30 shadow-[0_22px_55px_-22px_rgba(48,37,30,0.24)]">
                <Image
                  src="/images/pearl-mini-hall.jpg"
                  alt="Warm sunlit boutique hall ready for guests"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </Reveal>

            <div className="lg:col-span-7 space-y-6">
              <SectionHeading
                eyebrow="Signature Standards"
                title="Why Families Return Generation After Generation"
                align="left"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {WHY_CHOOSE_US.map((item) => (
                  <Reveal
                    key={item.number}
                    className="rounded-2xl bg-[#FFF9F0] border border-[#C6A15B]/22 p-5"
                  >
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="w-6 h-6 rounded-full bg-[#F3E9D4] flex items-center justify-center text-[#9A7738]">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                      <h4 className="font-serif text-lg font-medium text-[#30251E]">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-[12.5px] text-[#5C4B3F] font-light leading-relaxed">
                      {item.description}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="py-20 sm:py-24 bg-[#1D1510] text-[#FFF9F0]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <SectionHeading
            eyebrow="Our Journey"
            title="Milestones in Excellence"
            subtitle="Illustrative brand story showcasing how a flagship multi-hall estate grows with its city."
            theme="dark"
            className="mb-14"
          />

          <div className="space-y-6">
            {MILESTONES.map((m, idx) => (
              <Reveal key={m.year} delay={idx * 0.06}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 rounded-2xl border border-[#E8D5B0]/20 bg-[#FFF9F0]/5 p-6 sm:p-7">
                  <span className="font-serif text-3xl sm:text-4xl text-[#E8D5B0] shrink-0 w-24">
                    {m.year}
                  </span>
                  <div className="hidden sm:block w-px h-12 bg-[#C6A15B]/35" />
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[#FFF9F0]">
                      {m.title}
                    </h3>
                    <p className="text-sm text-[#EFE8DC]/78 font-light mt-1 leading-relaxed">
                      {m.text}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14 text-center">
            <div className="inline-flex items-center gap-2 text-xs text-[#E8D5B0] mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Experience the estate in person
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/halls"
                className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium"
              >
                Explore Our Halls
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact#enquiry"
                className="glass-dark inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium text-[#FFF9F0] hover:bg-[#FFF9F0]/15 transition-colors"
              >
                <CalendarCheck className="w-4 h-4 text-[#E8D5B0]" />
                Book a Private Tour
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
