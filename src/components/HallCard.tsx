"use client";

import Image from "next/image";
import Link from "next/link";
import { Users, ArrowUpRight, CheckCircle2, CalendarCheck } from "lucide-react";
import type { HallSpec } from "@/data/halls";

interface HallCardProps {
  hall: HallSpec;
}

export function HallCard({ hall }: HallCardProps) {
  return (
    <article className="group flex flex-col h-full rounded-[1.75rem] bg-[#FFF9F0] border border-[#C6A15B]/25 overflow-hidden shadow-[0_14px_45px_-22px_rgba(48,37,30,0.18)] hover:shadow-[0_24px_60px_-20px_rgba(48,37,30,0.26)] hover:-translate-y-1 transition-all duration-500">
      {/* Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFE8DC]">
        <Image
          src={hall.image}
          alt={`${hall.name} — ${hall.shortTag} in Visakhapatnam`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D1510]/65 via-transparent to-[#1D1510]/15" />

        {/* Top badges */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <span className="glass-dark rounded-full px-3.5 py-1 text-[10.5px] uppercase tracking-[0.2em] text-[#FFF9F0] font-medium">
            {hall.shortTag}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF9F0]/92 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-[#30251E] shadow-sm">
            <Users className="w-3.5 h-3.5 text-[#9A7738]" />
            {hall.capacityLabel}
          </span>
        </div>

        {/* Starting tariff overlay */}
        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-[#FFF9F0]">
          <div className="flex flex-wrap gap-1.5">
            {hall.suitableFor.slice(0, 2).map((occasion) => (
              <span
                key={occasion}
                className="rounded-full bg-[#C6A15B]/28 backdrop-blur-sm border border-[#E8D5B0]/40 px-2.5 py-0.5 text-[10px] font-medium tracking-wide"
              >
                {occasion}
              </span>
            ))}
          </div>
          <div className="text-right shrink-0">
            <span className="block text-[9.5px] uppercase tracking-[0.2em] text-[#E8D5B0]">
              From
            </span>
            <span className="font-serif text-lg font-semibold leading-none">
              {hall.startingPriceLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-6">
        <div className="mb-3">
          <h3 className="font-serif text-2xl font-medium text-[#30251E] group-hover:text-[#7A5C27] transition-colors">
            {hall.name}
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed text-[#5C4B3F] font-light line-clamp-2">
            {hall.shortDescription}
          </p>
        </div>

        {/* Key facilities */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 py-4 my-2 border-y border-[#C6A15B]/18">
          {hall.highlights.slice(0, 4).map((feat) => (
            <div
              key={feat}
              className="flex items-center gap-1.5 text-[12px] text-[#30251E]/90"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A15B] shrink-0" />
              <span className="truncate">{feat}</span>
            </div>
          ))}
        </div>

        {/* Suitable for line */}
        <p className="text-[11.5px] text-[#7C6A5C] mb-5">
          <span className="font-medium text-[#7A5C27]">Suitable for:</span>{" "}
          {hall.suitableFor.join(", ")}
        </p>

        {/* Actions */}
        <div className="mt-auto grid grid-cols-2 gap-2.5">
          <Link
            href={`/halls/${hall.slug}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C6A15B]/45 bg-[#F8F4ED] px-4 py-2.5 text-xs font-medium text-[#30251E] hover:bg-[#F3E9D4] hover:border-[#9A7738] transition-colors"
          >
            View Details
            <ArrowUpRight className="w-3.5 h-3.5 text-[#9A7738]" />
          </Link>
          <Link
            href={`/contact?hall=${hall.slug}#enquiry`}
            className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            Enquire Now
          </Link>
        </div>
      </div>
    </article>
  );
}
