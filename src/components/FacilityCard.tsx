"use client";

import {
  Snowflake,
  Car,
  UtensilsCrossed,
  Sparkles,
  Zap,
  Crown,
  BedDouble,
  Users,
  ShieldCheck,
  LampCeiling,
} from "lucide-react";
import type { FacilityItem } from "@/data/content";

const ICON_MAP = {
  Snowflake,
  Car,
  UtensilsCrossed,
  Sparkles,
  Zap,
  Crown,
  BedDouble,
  Users,
  ShieldCheck,
  LampCeiling,
};

export function FacilityCard({
  facility,
  compact = false,
}: {
  facility: FacilityItem;
  compact?: boolean;
}) {
  const Icon = ICON_MAP[facility.iconName];

  return (
    <div
      className={`group relative rounded-2xl bg-[#FFF9F0] border border-[#C6A15B]/22 hover:border-[#C6A15B]/55 transition-all duration-400 shadow-[0_10px_30px_-22px_rgba(48,37,30,0.2)] hover:shadow-[0_18px_40px_-18px_rgba(154,119,56,0.24)] hover:-translate-y-1 ${
        compact ? "p-5" : "p-6 sm:p-7"
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F3E9D4] to-[#EFE8DC] border border-[#C6A15B]/30 flex items-center justify-center text-[#9A7738] transition-transform duration-400 group-hover:scale-110 group-hover:bg-[#C6A15B] group-hover:text-[#FFF9F0]">
          <Icon className="w-5 h-5" />
        </div>
        <span className="rounded-full bg-[#F8F4ED] border border-[#C6A15B]/25 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#7A5C27]">
          {facility.metric}
        </span>
      </div>

      <h3 className="font-serif text-lg sm:text-xl font-medium text-[#30251E] group-hover:text-[#7A5C27] transition-colors">
        {facility.title}
      </h3>
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#9A7738] mt-0.5 mb-2.5">
        {facility.subtitle}
      </p>
      <p className="text-[13px] leading-relaxed text-[#5C4B3F] font-light">
        {facility.description}
      </p>
    </div>
  );
}
