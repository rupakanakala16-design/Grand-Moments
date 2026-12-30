"use client";

import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { SITE_CONFIG } from "@/data/site";

export function FloatingWhatsApp() {
  const url = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    "Hello Grand Moments! I would like to enquire about venue availability and packages."
  )}`;

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Grand Moments"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.9, type: "spring", stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.96 }}
      className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 group flex items-center gap-2.5 rounded-full bg-[#1F7A53] text-[#FFF9F0] px-4 py-3 sm:px-5 shadow-[0_12px_32px_-8px_rgba(31,122,83,0.65)] ring-2 ring-[#E8D5B0]/55 hover:bg-[#196645] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] focus-visible:ring-offset-2"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline text-xs font-medium tracking-wide">
        WhatsApp Enquiry
      </span>
    </motion.a>
  );
}
