"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  MapPin,
  Phone,
  MessageCircle,
  Star,
  Award,
  Sparkles,
  Check,
  Quote,
} from "lucide-react";
import { HALLS } from "@/data/halls";
import {
  FACILITIES,
  EVENT_TYPES,
  WHY_CHOOSE_US,
  TESTIMONIALS,
  PRICING_TIERS,
} from "@/data/content";
import { SITE_CONFIG } from "@/data/site";
import { SectionHeading } from "./SectionHeading";
import { HallCard } from "./HallCard";
import { FacilityCard } from "./FacilityCard";
import {
  GoldParticles,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HomeClient() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.2]);

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#1D1510]"
      >
        {/* Parallax + subtle zoom background */}
        <motion.div
          style={{ y: bgY }}
          className="absolute inset-0 -top-10 -bottom-10"
        >
          <Image
            src="/images/grand-palace-hall.jpg"
            alt="Grand Moments flagship luxury wedding ballroom illuminated with crystal chandeliers"
            fill
            priority
            sizes="100vw"
            className="object-cover hero-zoom opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1D1510]/65 via-[#1D1510]/45 to-[#1D1510]/85" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(198,161,91,0.14)_0%,transparent_65%)]" />
        </motion.div>

        <GoldParticles />

        {/* Content */}
        <motion.div
          style={{ opacity: contentOpacity }}
          className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-8 pt-28 pb-20 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
            className="inline-flex items-center gap-3 rounded-full glass-dark px-5 py-2 mb-7"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E8D5B0]" />
            <span className="text-[11px] uppercase tracking-[0.3em] text-[#E8D5B0] font-medium">
              Grand Moments · Visakhapatnam
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12, ease: LUXURY_EASE }}
            className="font-serif text-4xl sm:text-6xl lg:text-[4.65rem] font-medium text-[#FFF9F0] leading-[1.08] tracking-tight drop-shadow-[0_6px_30px_rgba(0,0,0,0.35)]"
          >
            Celebrate Life&apos;s{" "}
            <span className="italic font-normal text-[#E8D5B0]">
              Biggest Moments
            </span>{" "}
            With Us.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.28, ease: LUXURY_EASE }}
            className="mt-6 max-w-2xl mx-auto text-sm sm:text-lg text-[#EFE8DC]/90 font-light leading-relaxed"
          >
            The perfect destination for weddings, receptions, celebrations and
            unforgettable events.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.42, ease: LUXURY_EASE }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/halls"
              className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-sm font-medium tracking-wide"
            >
              Explore Our Venues
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact#enquiry"
              className="glass-dark w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-sm font-medium text-[#FFF9F0] tracking-wide hover:bg-[#FFF9F0]/18 hover:border-[#E8D5B0]/55 transition-all"
            >
              <CalendarCheck className="w-4 h-4 text-[#E8D5B0]" />
              Book a Visit
            </Link>
          </motion.div>

          {/* Subtle hero trust ribbon */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.6 }}
            className="mt-14 pt-8 border-t border-[#E8D5B0]/20 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl mx-auto"
          >
            {[
              { value: "6", label: "Signature Venues" },
              { value: "2,000+", label: "Guest Capacity" },
              { value: "500+", label: "Car Parking" },
              { value: "100%", label: "Power Backup" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-serif text-2xl sm:text-3xl font-medium text-[#E8D5B0]">
                  {stat.value}
                </p>
                <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#EFE8DC]/75 mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.a
          href="#introduction"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-[#E8D5B0]/85 hover:text-[#FFF9F0] transition-colors"
          aria-label="Scroll to introduction"
        >
          <span className="text-[9.5px] uppercase tracking-[0.3em]">Scroll</span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown className="w-4 h-4" />
          </motion.span>
        </motion.a>
      </section>

      {/* 2. INTRODUCTION */}
      <section
        id="introduction"
        className="relative py-20 sm:py-28 bg-[#F8F4ED]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <Reveal className="lg:col-span-6 relative">
              <div className="relative aspect-[4/3.4] rounded-[2rem] overflow-hidden border border-[#C6A15B]/30 shadow-[0_24px_65px_-24px_rgba(48,37,30,0.28)]">
                <Image
                  src="/images/royal-celebration-hall.jpg"
                  alt="Ornate South Indian golden mandapam stage inside Royal Celebration Hall"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="hidden sm:flex absolute -bottom-7 -right-6 glass-light rounded-2xl p-5 shadow-[0_18px_45px_-16px_rgba(48,37,30,0.25)] items-center gap-4 max-w-[260px]">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#D3B06B] to-[#9A7738] flex items-center justify-center text-[#FFF9F0] shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-serif text-xl font-semibold text-[#30251E] leading-tight">
                    15+ Years
                  </p>
                  <p className="text-[11.5px] text-[#5C4B3F] leading-snug mt-0.5">
                    Of gracious Indian celebration hospitality
                  </p>
                </div>
              </div>
            </Reveal>

            <div className="lg:col-span-6 space-y-6">
              <SectionHeading
                eyebrow="Welcome to Grand Moments"
                title="Architectural Grandeur Crafted for Timeless Celebrations"
                align="left"
              />
              <Reveal delay={0.1}>
                <p className="text-sm sm:text-base text-[#5C4B3F] font-light leading-relaxed">
                  Designed as Visakhapatnam&apos;s premier destination for weddings
                  and milestone occasions, Grand Moments brings together six
                  distinct luxury halls and an enchanting open-air garden lawn
                  under one seamless hospitality estate.
                </p>
              </Reveal>
              <Reveal delay={0.16}>
                <p className="text-sm sm:text-base text-[#5C4B3F] font-light leading-relaxed">
                  Whether your family envisions a carved golden temple mandapam,
                  a candlelit ivory ballroom reception, a sunlit naming ceremony,
                  or a 2,000-guest convention gala, every detail — from chilled
                  acoustics to valet arrival and bridal comfort — is thoughtfully
                  orchestrated.
                </p>
              </Reveal>

              <Reveal delay={0.22}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                  {[
                    "Fully AC & pillar-free grand halls",
                    "Dedicated banana-leaf & buffet dining",
                    "Luxury bridal & family suites",
                    "Custom floral & stage design partners",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5 rounded-xl bg-[#FFF9F0] border border-[#C6A15B]/22 px-4 py-3 text-[13px] text-[#30251E]"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#F3E9D4] flex items-center justify-center text-[#9A7738] shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.28} className="pt-3 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium"
                >
                  Discover Our Story
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/45 px-7 py-3.5 text-sm font-medium text-[#30251E] hover:bg-[#FFF9F0] transition-colors"
                >
                  View Photo Gallery
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <div className="gold-divider max-w-6xl mx-auto" />

      {/* 3. FEATURED VENUES */}
      <section className="py-20 sm:py-28 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <SectionHeading
              eyebrow="Our Signature Venues"
              title="Six Distinct Spaces, One Standard of Grace"
              subtitle="Every hall features its own architectural character, dedicated dining facilities, and photography-first lighting."
              align="left"
            />
            <Link
              href="/halls"
              className="shrink-0 inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/50 bg-[#FFF9F0] px-6 py-3 text-xs sm:text-sm font-medium text-[#30251E] hover:bg-[#F3E9D4] transition-colors self-start md:self-auto"
            >
              Compare All Venues
              <ArrowRight className="w-4 h-4 text-[#9A7738]" />
            </Link>
          </div>

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {HALLS.map((hall) => (
              <StaggerItem key={hall.slug}>
                <HallCard hall={hall} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 4. FACILITIES */}
      <section className="py-20 sm:py-28 bg-[#EFE8DC]/75 border-y border-[#C6A15B]/18">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            eyebrow="World-Class Amenities"
            title="Every Comfort Thoughtfully Provided"
            subtitle="Engineered for effortless Indian celebrations — from quiet dual-zone air conditioning and redundant power to 500-car valet parking."
            className="mb-14"
          />

          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {FACILITIES.slice(0, 10).map((facility) => (
              <StaggerItem key={facility.id}>
                <FacilityCard facility={facility} compact />
              </StaggerItem>
            ))}
          </StaggerGroup>

          <Reveal className="text-center mt-12">
            <Link
              href="/facilities"
              className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/50 bg-[#FFF9F0] px-7 py-3.5 text-sm font-medium text-[#30251E] hover:bg-[#F3E9D4] transition-colors"
            >
              Explore Detailed Facilities
              <ArrowRight className="w-4 h-4 text-[#9A7738]" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 5. TYPES OF CELEBRATIONS */}
      <section className="py-20 sm:py-28 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            eyebrow="Types of Celebrations"
            title="Crafted for Every Cherished Chapter"
            subtitle="From sacred dawn muhurthams to starlit receptions, naming ceremonies, and flagship corporate galas."
            className="mb-14"
          />

          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {EVENT_TYPES.map((event) => (
              <StaggerItem key={event.title}>
                <div className="group relative h-full rounded-[1.5rem] overflow-hidden border border-[#C6A15B]/25 bg-[#1D1510] aspect-[4/4.6] shadow-[0_14px_40px_-20px_rgba(48,37,30,0.28)]">
                  <Image
                    src={event.image}
                    alt={`${event.title} at Grand Moments`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover opacity-85 transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D1510] via-[#1D1510]/45 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-[#FFF9F0]">
                    <p className="text-[10px] uppercase tracking-[0.26em] text-[#E8D5B0] font-medium">
                      {event.tagline}
                    </p>
                    <h3 className="font-serif text-xl sm:text-2xl font-medium mt-1">
                      {event.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#EFE8DC]/85 font-light leading-relaxed line-clamp-3">
                      {event.description}
                    </p>
                    <p className="mt-3 pt-3 border-t border-[#E8D5B0]/20 text-[10.5px] text-[#E8D5B0]">
                      Recommended: {event.recommendedHall}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 6. WHY CHOOSE US */}
      <section className="relative py-20 sm:py-28 bg-[#1D1510] text-[#FFF9F0] overflow-hidden">
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[450px] opacity-18 blur-3xl"
          style={{ background: "radial-gradient(circle, #C6A15B 0%, transparent 70%)" }}
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            eyebrow="The Grand Moments Standard"
            title="Why Families Choose Us"
            subtitle="Designed by event veterans who understand the rhythm, warmth, and expectations of Indian celebrations."
            theme="dark"
            className="mb-14"
          />

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_US.map((item) => (
              <StaggerItem key={item.number}>
                <div className="h-full rounded-[1.5rem] border border-[#E8D5B0]/22 bg-[#FFF9F0]/5 backdrop-blur-md p-7 hover:bg-[#FFF9F0]/10 hover:border-[#C6A15B]/55 transition-all duration-400">
                  <span className="font-serif text-4xl font-light text-[#E8D5B0]/75">
                    {item.number}
                  </span>
                  <div className="h-px w-10 bg-[#C6A15B] my-4" />
                  <h3 className="font-serif text-xl font-medium text-[#FFF9F0] mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-[13px] text-[#EFE8DC]/78 font-light leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 7. PRICING PREVIEW */}
      <section className="py-20 sm:py-28 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            eyebrow="Indicative Venue Tariffs"
            title="Transparent Sample Packages"
            subtitle="Illustrative starting rates tailored to guest scale. Final quotations depend on event date, guest count, and customization."
            className="mb-14"
          />

          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRICING_TIERS.map((tier) => (
              <StaggerItem key={tier.id}>
                <div
                  className={`relative flex flex-col h-full rounded-[1.75rem] p-7 border transition-all duration-400 hover:-translate-y-1 ${
                    tier.badge
                      ? "bg-[#30251E] text-[#FFF9F0] border-[#C6A15B] shadow-[0_24px_60px_-20px_rgba(48,37,30,0.45)]"
                      : "bg-[#FFF9F0] text-[#30251E] border-[#C6A15B]/28 shadow-[0_14px_40px_-22px_rgba(48,37,30,0.18)]"
                  }`}
                >
                  {tier.badge && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#D3B06B] to-[#9A7738] px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FFF9F0] shadow-md whitespace-nowrap">
                      {tier.badge}
                    </span>
                  )}
                  <p
                    className={`text-[11px] uppercase tracking-[0.22em] font-medium ${
                      tier.badge ? "text-[#E8D5B0]" : "text-[#7A5C27]"
                    }`}
                  >
                    {tier.capacity}
                  </p>
                  <h3 className="font-serif text-2xl font-medium mt-1.5">
                    {tier.name}
                  </h3>
                  <p
                    className={`text-xs mt-1 ${
                      tier.badge ? "text-[#EFE8DC]/75" : "text-[#7C6A5C]"
                    }`}
                  >
                    {tier.hallExample}
                  </p>
                  <div className="my-5 py-4 border-y border-[#C6A15B]/25">
                    <span
                      className={`text-[10px] uppercase tracking-[0.2em] block ${
                        tier.badge ? "text-[#E8D5B0]" : "text-[#7C6A5C]"
                      }`}
                    >
                      Starting from
                    </span>
                    <span className="font-serif text-3xl sm:text-4xl font-semibold">
                      {tier.price}
                    </span>
                  </div>
                  <p
                    className={`text-[12.5px] font-light leading-relaxed mb-6 ${
                      tier.badge ? "text-[#EFE8DC]/85" : "text-[#5C4B3F]"
                    }`}
                  >
                    {tier.description}
                  </p>
                  <Link
                    href={`/contact?hall=${tier.hallSlug}&tier=${encodeURIComponent(
                      tier.name
                    )}#enquiry`}
                    className={`mt-auto inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-medium transition-colors ${
                      tier.badge
                        ? "btn-gold"
                        : "border border-[#C6A15B]/50 text-[#30251E] hover:bg-[#F3E9D4]"
                    }`}
                  >
                    Check Availability
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <p className="text-center text-xs text-[#7C6A5C] mt-8">
            All tariffs shown are illustrative demonstration estimates and depend on event date, guest count, decor, and catering requirements.{" "}
            <Link href="/availability" className="text-[#7A5C27] underline underline-offset-4 hover:text-[#30251E] mr-2">
              Open availability calendar
            </Link>
            ·{" "}
            <Link href="/pricing" className="text-[#7A5C27] underline underline-offset-4 hover:text-[#30251E] ml-2">
              View full comparison
            </Link>
          </p>
        </div>
      </section>

      <div className="gold-divider max-w-6xl mx-auto" />

      {/* 8. TESTIMONIALS */}
      <section className="py-20 sm:py-28 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeading
            eyebrow="Cherished Words"
            title="Stories From Hosting Families"
            subtitle="Reflections from couples, parents, and corporate hosts who trusted Grand Moments with their landmark occasions."
            className="mb-14"
          />

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TESTIMONIALS.map((t) => (
              <StaggerItem key={t.name}>
                <div className="h-full rounded-[1.75rem] bg-[#FFF9F0] border border-[#C6A15B]/25 p-7 sm:p-8 shadow-[0_14px_45px_-24px_rgba(48,37,30,0.18)] flex flex-col">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-1 text-[#C6A15B]">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-[#C6A15B] text-[#C6A15B]"
                        />
                      ))}
                    </div>
                    <Quote className="w-7 h-7 text-[#C6A15B]/40" />
                  </div>
                  <p className="font-serif italic text-lg sm:text-[1.15rem] text-[#30251E] leading-relaxed flex-1">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-6 pt-5 border-t border-[#C6A15B]/18">
                    <p className="font-medium text-sm text-[#30251E]">
                      {t.name}
                    </p>
                    <p className="text-xs text-[#7A5C27] mt-0.5">{t.event}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* 9. CONTACT CTA */}
      <section className="relative py-20 sm:py-28 overflow-hidden bg-[#1D1510]">
        <div className="absolute inset-0">
          <Image
            src="/images/royal-garden-venue.jpg"
            alt="Royal Garden Venue illuminated outdoor wedding lawn at night"
            fill
            sizes="100vw"
            className="object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1D1510]/92 via-[#1D1510]/78 to-[#1D1510]/88" />
        </div>
        <GoldParticles className="opacity-50" />

        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <Reveal>
            <p className="text-[11px] uppercase tracking-[0.3em] text-[#E8D5B0] font-medium mb-3">
              Begin Your Celebration
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#FFF9F0] leading-tight">
              Reserve a Private Walkthrough of Grand Moments
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-[#EFE8DC]/85 font-light leading-relaxed">
              Experience our chandeliers, mandapam acoustics, dining wings, and
              evening lawn lighting in person with our dedicated event desk.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                href="/contact#enquiry"
                className="btn-gold w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-medium"
              >
                <CalendarCheck className="w-4 h-4" />
                Enquire &amp; Check Dates
              </Link>
              <a
                href={`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                  "Hello Grand Moments, I would like to schedule a venue visit."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#1F7A53] text-[#FFF9F0] px-7 py-4 text-sm font-medium hover:bg-[#196645] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Desk
              </a>
              <a
                href={`tel:${SITE_CONFIG.phoneHref}`}
                className="glass-dark w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-medium text-[#FFF9F0] hover:bg-[#FFF9F0]/15 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#E8D5B0]" />
                {SITE_CONFIG.phone}
              </a>
            </div>

            <div className="mt-8 inline-flex items-center gap-2 text-xs text-[#E8D5B0]/90">
              <MapPin className="w-3.5 h-3.5" />
              <span>{SITE_CONFIG.address} · Demo Contact Information</span>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
