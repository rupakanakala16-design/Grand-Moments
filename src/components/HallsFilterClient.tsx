"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HALLS } from "@/data/halls";
import { HallCard } from "./HallCard";

const FILTERS = [
  { id: "all", label: "All Venues (6)" },
  { id: "intimate", label: "Intimate (Up to 500)" },
  { id: "grand", label: "Grand (800 – 1,500)" },
  { id: "mega", label: "Convention (2,000)" },
  { id: "outdoor", label: "Outdoor Lawn" },
];

export function HallsFilterClient() {
  const [filter, setFilter] = useState("all");

  const visibleHalls = HALLS.filter((hall) => {
    if (filter === "all") return true;
    if (filter === "intimate") return hall.capacity <= 500;
    if (filter === "grand") return hall.capacity >= 800 && hall.capacity <= 1500;
    if (filter === "mega") return hall.capacity >= 2000;
    if (filter === "outdoor") return hall.slug === "royal-garden-venue";
    return true;
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`relative rounded-full px-5 py-2.5 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? "text-[#FFF9F0]"
                  : "bg-[#FFF9F0] border border-[#C6A15B]/30 text-[#30251E] hover:border-[#C6A15B]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="halls-filter-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#D3B06B] via-[#C6A15B] to-[#9A7738] shadow-[0_8px_22px_-8px_rgba(154,119,56,0.5)]"
                />
              )}
              <span className="relative z-10">{f.label}</span>
            </button>
          );
        })}
      </div>

      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        <AnimatePresence mode="popLayout">
          {visibleHalls.map((hall) => (
            <motion.div
              key={hall.slug}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
            >
              <HallCard hall={hall} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
