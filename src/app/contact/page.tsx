import type { Metadata } from "next";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Navigation,
  AlertTriangle,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ContactBookingClient } from "@/components/ContactBookingClient";
import { Reveal } from "@/components/MotionPrimitives";
import { SITE_CONFIG } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact & Booking Enquiry",
  description:
    "Contact Grand Moments Function Halls in MVP Colony, Visakhapatnam (demo information). Submit an enquiry, call, or connect via WhatsApp.",
};

export default function ContactPage() {
  const whatsappUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    "Hello Grand Moments Function Halls! I would like to check venue availability and arrange a visit."
  )}`;

  return (
    <div>
      <PageHeader
        eyebrow="Visit & Reserve"
        title="Begin Planning Your Grand Moment"
        subtitle="Reach our hospitality desk to check auspicious date availability, compare packages, or book a private guided tour of our venues."
        image="/images/royal-garden-venue.jpg"
        imageAlt="Royal Garden Venue illuminated outdoor wedding reception"
        breadcrumb="Contact & Enquiry"
      />

      <section className="py-16 sm:py-24 bg-[#F8F4ED]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Prominent Demo Information Notice */}
          <Reveal className="mb-12 rounded-2xl bg-[#F3E9D4] border border-[#C6A15B]/55 p-5 flex items-start gap-3.5">
            <AlertTriangle className="w-5 h-5 text-[#7A5C27] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#30251E] leading-relaxed">
              <strong className="uppercase tracking-wider text-[11px] text-[#7A5C27] block mb-0.5">
                Demo Information — Must Replace Before Publishing
              </strong>
              The business address, phone number, email address, map location,
              and pricing shown on this website are demonstration placeholders
              prepared for showcase presentations.
            </div>
          </Reveal>

          <ContactBookingClient
            leftColumn={
              <>
              <Reveal className="rounded-[2rem] bg-[#30251E] text-[#FFF9F0] border border-[#C6A15B]/40 p-7 sm:p-8 shadow-[0_22px_55px_-22px_rgba(29,21,16,0.48)]">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B]/18 border border-[#E8D5B0]/30 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[#E8D5B0] font-medium mb-4">
                  Sample Business Details
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium">
                  {SITE_CONFIG.businessName}
                </h2>
                <p className="text-xs sm:text-sm text-[#EFE8DC]/75 font-light mt-1.5 mb-7">
                  Visit our concierge office daily for venue walkthroughs,
                  floor-plan reviews, and availability checks.
                </p>

                <ul className="space-y-5 text-sm">
                  <li className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-[#FFF9F0]/8 border border-[#E8D5B0]/25 flex items-center justify-center text-[#E8D5B0] shrink-0">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#E8D5B0]">
                        Address (Demo)
                      </p>
                      <p className="text-[#FFF9F0] mt-0.5 leading-snug">
                        {SITE_CONFIG.address}
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-[#FFF9F0]/8 border border-[#E8D5B0]/25 flex items-center justify-center text-[#E8D5B0] shrink-0">
                      <Phone className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#E8D5B0]">
                        Phone (Demo)
                      </p>
                      <a
                        href={`tel:${SITE_CONFIG.phoneHref}`}
                        className="text-[#FFF9F0] hover:text-[#E8D5B0] transition-colors mt-0.5 inline-block"
                      >
                        {SITE_CONFIG.phone}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-[#FFF9F0]/8 border border-[#E8D5B0]/25 flex items-center justify-center text-[#E8D5B0] shrink-0">
                      <Mail className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#E8D5B0]">
                        Email (Demo)
                      </p>
                      <a
                        href={`mailto:${SITE_CONFIG.email}`}
                        className="text-[#FFF9F0] hover:text-[#E8D5B0] transition-colors mt-0.5 inline-block break-all"
                      >
                        {SITE_CONFIG.email}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-[#FFF9F0]/8 border border-[#E8D5B0]/25 flex items-center justify-center text-[#E8D5B0] shrink-0">
                      <Clock className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#E8D5B0]">
                        Business Hours
                      </p>
                      <p className="text-[#FFF9F0] mt-0.5">
                        {SITE_CONFIG.hours}
                      </p>
                    </div>
                  </li>
                </ul>

                {/* Quick Action Buttons */}
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1F7A53] text-[#FFF9F0] px-4 py-2.5 text-xs font-medium hover:bg-[#196645] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href={`tel:${SITE_CONFIG.phoneHref}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E8D5B0]/35 text-[#FFF9F0] px-4 py-2.5 text-xs font-medium hover:bg-[#FFF9F0]/10 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#E8D5B0]" />
                    Call Us
                  </a>
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E8D5B0]/35 text-[#FFF9F0] px-4 py-2.5 text-xs font-medium hover:bg-[#FFF9F0]/10 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#E8D5B0]" />
                    Email
                  </a>
                </div>
              </Reveal>

              {/* Directions Card */}
              <Reveal
                delay={0.1}
                className="rounded-[1.75rem] bg-[#FFF9F0] border border-[#C6A15B]/25 p-7"
              >
                <div className="flex items-center gap-2.5 mb-4">
                  <Navigation className="w-4 h-4 text-[#9A7738]" />
                  <h3 className="font-serif text-xl font-medium text-[#30251E]">
                    Directions &amp; Landmarks
                  </h3>
                </div>
                <p className="text-xs text-[#5C4B3F] font-light mb-4">
                  Conveniently situated in MVP Colony with wide approach roads
                  suited for wedding processions and guest buses.
                </p>
                <ul className="divide-y divide-[#C6A15B]/15 text-xs sm:text-sm">
                  {SITE_CONFIG.landmarks.map((lm) => (
                    <li
                      key={lm.name}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <span className="text-[#30251E]">{lm.name}</span>
                      <span className="text-[#7A5C27] text-xs font-medium shrink-0">
                        {lm.distance}
                      </span>
                    </li>
                  ))}
                </ul>
              </Reveal>
              </>
            }
          />

          {/* Styled Google Maps Placeholder */}
          <Reveal className="mt-16 rounded-[2rem] overflow-hidden border border-[#C6A15B]/30 bg-[#EFE8DC] shadow-[0_20px_55px_-24px_rgba(48,37,30,0.2)]">
            <div className="relative h-[340px] sm:h-[380px] flex items-center justify-center p-6 overflow-hidden">
              {/* Architectural subtle street-grid pattern */}
              <div
                className="absolute inset-0 opacity-45"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(198,161,91,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(198,161,91,0.22) 1px, transparent 1px)",
                  backgroundSize: "48px 48px",
                }}
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  background:
                    "radial-gradient(circle at 50% 50%, rgba(198,161,91,0.35), transparent 62%)",
                }}
                aria-hidden="true"
              />

              <div className="relative z-10 max-w-md w-full glass-light rounded-3xl p-7 text-center shadow-[0_20px_50px_-18px_rgba(48,37,30,0.24)]">
                <div className="mx-auto w-14 h-14 rounded-full bg-gradient-to-br from-[#D3B06B] to-[#9A7738] flex items-center justify-center text-[#FFF9F0] shadow-lg mb-4">
                  <MapPin className="w-6 h-6" />
                </div>
                <p className="text-[10.5px] uppercase tracking-[0.26em] text-[#7A5C27] font-medium">
                  Google Maps Location Placeholder (Demo)
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#30251E] mt-1">
                  MVP Colony, Visakhapatnam
                </h3>
                <p className="text-xs text-[#5C4B3F] font-light mt-2 leading-relaxed">
                  Replace this placeholder card with an embedded Google Maps
                  iframe using your verified venue coordinates before launching.
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    "MVP Colony, Visakhapatnam, Andhra Pradesh, India"
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold mt-5 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-medium"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Open Area in Google Maps
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
