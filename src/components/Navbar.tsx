"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Phone, CalendarCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { SITE_CONFIG } from "@/data/site";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/halls", label: "Halls" },
  { href: "/facilities", label: "Facilities" },
  { href: "/gallery", label: "Gallery" },
  { href: "/pricing", label: "Pricing" },
  { href: "/availability", label: "Availability" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const mobileOpen = mobileOpenPath === pathname;
  const setMobileOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setMobileOpenPath((prev) => {
      const current = prev === pathname;
      const value = typeof next === "function" ? next(current) : next;
      return value ? pathname : null;
    });
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isLightHeader = !scrolled;

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#FFF9F0]/92 backdrop-blur-md shadow-[0_8px_30px_-14px_rgba(48,37,30,0.18)] border-b border-[#C6A15B]/25 py-3"
            : "bg-gradient-to-b from-[#1D1510]/65 via-[#1D1510]/25 to-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          <BrandLogo variant={isLightHeader ? "light" : "dark"} size="sm" />

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 xl:gap-2"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-3 py-2 text-[13px] font-medium tracking-wide transition-colors rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] ${
                    isLightHeader
                      ? isActive
                        ? "text-[#FFF9F0]"
                        : "text-[#FFF9F0]/82 hover:text-[#FFF9F0]"
                      : isActive
                      ? "text-[#7A5C27]"
                      : "text-[#30251E]/85 hover:text-[#7A5C27]"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className={`absolute left-3 right-3 bottom-1 h-[1.5px] rounded-full ${
                        isLightHeader ? "bg-[#E8D5B0]" : "bg-[#C6A15B]"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <Link
              href="/login"
              className={`rounded-full px-3.5 py-2 text-[12px] font-medium border transition-colors ${
                isLightHeader
                  ? "border-[#E8D5B0]/40 text-[#FFF9F0] hover:bg-[#FFF9F0]/15"
                  : "border-[#C6A15B]/35 text-[#30251E] hover:bg-[#F7F0DF]"
              }`}
            >
              Sign In
            </Link>
            <Link
              href="/contact#enquiry"
              className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-2"
            >
              <CalendarCheck className="w-4 h-4" />
              Book Now
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] ${
              isLightHeader
                ? "border-[#E8D5B0]/40 bg-[#1D1510]/35 text-[#FFF9F0]"
                : "border-[#C6A15B]/35 bg-[#FFF9F0] text-[#30251E]"
            }`}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 lg:hidden bg-[#1D1510]/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 bottom-0 w-full max-w-xs bg-[#FFF9F0] shadow-2xl flex flex-col border-l border-[#C6A15B]/25"
              aria-label="Mobile Navigation Menu"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#C6A15B]/20">
                <BrandLogo variant="dark" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-9 h-9 rounded-full border border-[#C6A15B]/30 flex items-center justify-center text-[#30251E] hover:bg-[#F3E9D4] transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-5 py-6 space-y-1.5">
                {NAV_LINKS.map((link, i) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);

                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * i, duration: 0.3 }}
                    >
                      <Link
                        href={link.href}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-[#F3E9D4] text-[#7A5C27] border border-[#C6A15B]/30"
                            : "text-[#30251E] hover:bg-[#F8F4ED]"
                        }`}
                      >
                        <span>{link.label}</span>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C6A15B]" />
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              <div className="p-6 border-t border-[#C6A15B]/20 space-y-2.5 bg-[#F8F4ED]">
                <Link
                  href="/contact#enquiry"
                  className="btn-gold w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium"
                >
                  <CalendarCheck className="w-4 h-4" />
                  Book a Visit
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-medium border border-[#C6A15B]/45 text-[#30251E] hover:bg-[#FFF9F0]"
                  >
                    Customer Login
                  </Link>
                  <Link
                    href="/owner/login"
                    className="inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-medium bg-[#30251E] text-[#E8D5B0]"
                  >
                    Owner Portal
                  </Link>
                </div>
                <a
                  href={`tel:${SITE_CONFIG.phoneHref}`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-medium border border-[#C6A15B]/35 text-[#30251E] hover:bg-[#FFF9F0] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#9A7738]" />
                  {SITE_CONFIG.phone}
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
