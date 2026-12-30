"use client";

import { Reveal } from "./MotionPrimitives";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  theme = "light",
  className = "",
}: SectionHeadingProps) {
  const isCenter = align === "center";
  const isDark = theme === "dark";

  return (
    <Reveal
      className={`${isCenter ? "mx-auto text-center max-w-2xl" : "max-w-2xl"} ${className}`}
    >
      <div
        className={`inline-flex items-center gap-3 mb-3 ${
          isCenter ? "justify-center" : ""
        }`}
      >
        <span
          className={`h-px w-8 ${
            isDark ? "bg-[#E8D5B0]/60" : "bg-[#C6A15B]/80"
          }`}
        />
        <span
          className={`text-[11px] font-medium uppercase tracking-[0.28em] ${
            isDark ? "text-[#E8D5B0]" : "text-[#7A5C27]"
          }`}
        >
          {eyebrow}
        </span>
        <span
          className={`h-px w-8 ${
            isDark ? "bg-[#E8D5B0]/60" : "bg-[#C6A15B]/80"
          }`}
        />
      </div>
      <h2
        className={`font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.15] tracking-tight ${
          isDark ? "text-[#FFF9F0]" : "text-[#30251E]"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-sm sm:text-base leading-relaxed font-light ${
            isDark ? "text-[#EFE8DC]/85" : "text-[#5C4B3F]"
          }`}
        >
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
