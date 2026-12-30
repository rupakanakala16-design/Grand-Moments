import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Share2,
} from "lucide-react";

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function YoutubeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}
import { BrandLogo } from "./BrandLogo";
import { SITE_CONFIG } from "@/data/site";
import { HALLS } from "@/data/halls";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/halls", label: "Our Halls" },
  { href: "/facilities", label: "Facilities" },
  { href: "/gallery", label: "Photo Gallery" },
  { href: "/pricing", label: "Sample Pricing" },
  { href: "/availability", label: "Availability Calendar" },
  { href: "/contact", label: "Contact & Enquiry" },
];

export function Footer() {
  return (
    <footer className="relative bg-[#1D1510] text-[#EFE8DC] overflow-hidden">
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#C6A15B]/70 to-transparent" />

      {/* Subtle warm radial glow */}
      <div
        className="pointer-events-none absolute -top-40 right-1/4 w-[520px] h-[520px] rounded-full opacity-15 blur-3xl"
        style={{ background: "radial-gradient(circle, #C6A15B 0%, transparent 70%)" }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[#C6A15B]/20">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo variant="light" size="md" />
            <p className="text-sm text-[#EFE8DC]/75 leading-relaxed font-light max-w-sm">
              Where timeless Indian hospitality meets refined architectural
              grandeur. Crafted for weddings, receptions, milestone
              celebrations, and distinguished corporate gatherings.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/35 bg-[#C6A15B]/10 px-3.5 py-1.5 text-[11px] text-[#E8D5B0]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6A15B]" />
              Demonstration Showcase Website
            </div>
            <div className="flex items-center gap-3 pt-1">
              {[
                { label: "Instagram", icon: InstagramIcon, href: SITE_CONFIG.socials.instagram },
                { label: "Facebook", icon: FacebookIcon, href: SITE_CONFIG.socials.facebook },
                { label: "YouTube", icon: YoutubeIcon, href: SITE_CONFIG.socials.youtube },
                { label: "Share WhatsApp", icon: Share2, href: `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent("Hello Grand Moments, I would like to enquire about booking a function hall.")}` },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="w-9 h-9 rounded-full border border-[#C6A15B]/35 flex items-center justify-center text-[#E8D5B0] hover:bg-[#C6A15B] hover:text-[#1D1510] transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-serif text-base font-medium text-[#FFF9F0] mb-5 tracking-wide">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#EFE8DC]/75 hover:text-[#E8D5B0] transition-colors font-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Venue Links */}
          <div className="lg:col-span-3">
            <h3 className="font-serif text-base font-medium text-[#FFF9F0] mb-5 tracking-wide">
              Signature Venues
            </h3>
            <ul className="space-y-2.5">
              {HALLS.map((hall) => (
                <li key={hall.slug}>
                  <Link
                    href={`/halls/${hall.slug}`}
                    className="text-sm text-[#EFE8DC]/75 hover:text-[#E8D5B0] transition-colors font-light flex items-center justify-between gap-2 max-w-[260px]"
                  >
                    <span className="truncate">{hall.name}</span>
                    <span className="text-[11px] text-[#C6A15B] shrink-0">
                      {hall.capacity}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif text-base font-medium text-[#FFF9F0] mb-5 tracking-wide">
              Visit &amp; Contact
            </h3>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#E8D5B0]/90">
              Demo Information — Replace Before Launch
            </p>
            <ul className="space-y-3.5 text-sm text-[#EFE8DC]/80 font-light">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C6A15B] shrink-0 mt-1" />
                <span>{SITE_CONFIG.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#C6A15B] shrink-0" />
                <a
                  href={`tel:${SITE_CONFIG.phoneHref}`}
                  className="hover:text-[#FFF9F0] transition-colors"
                >
                  {SITE_CONFIG.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#C6A15B] shrink-0" />
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="hover:text-[#FFF9F0] transition-colors break-all"
                >
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#C6A15B] shrink-0" />
                <span>{SITE_CONFIG.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EFE8DC]/60">
          <p>
            &copy; 2026 {SITE_CONFIG.businessName}. All rights reserved.
          </p>
          <p className="text-center sm:text-right flex flex-wrap items-center justify-center gap-3">
            <Link href="/login" className="hover:text-[#E8D5B0] underline underline-offset-4">
              Customer Portal
            </Link>
            <span>·</span>
            <Link href="/owner/login" className="hover:text-[#E8D5B0] underline underline-offset-4">
              Owner Portal
            </Link>
            <span>·</span>
            <span>Demo data — replace before launch.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
