"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { GoldParticles } from "./MotionPrimitives";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  breadcrumb: string;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  image,
  imageAlt,
  breadcrumb,
}: PageHeaderProps) {
  return (
    <section className="relative min-h-[42vh] sm:min-h-[46vh] flex items-end overflow-hidden bg-[#1D1510]">
      <div className="absolute inset-0">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D1510] via-[#1D1510]/65 to-[#1D1510]/45" />
      </div>
      <GoldParticles className="opacity-60" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-36 pb-14">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-[#E8D5B0]/90 mb-5"
          >
            <Link
              href="/"
              className="hover:text-[#FFF9F0] transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#C6A15B]" />
            <span className="text-[#FFF9F0] font-medium">{breadcrumb}</span>
          </nav>

          <div className="inline-flex items-center gap-3 mb-3">
            <span className="h-px w-8 bg-[#C6A15B]" />
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#E8D5B0] font-medium">
              {eyebrow}
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium text-[#FFF9F0] leading-[1.1] max-w-3xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#EFE8DC]/85 font-light leading-relaxed">
            {subtitle}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
