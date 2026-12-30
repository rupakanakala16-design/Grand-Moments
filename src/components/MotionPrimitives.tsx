"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RevealProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  delay?: number;
  yOffset?: number;
  duration?: number;
  className?: string;
}

export function Reveal({
  children,
  delay = 0,
  yOffset = 24,
  duration = 0.65,
  className = "",
  ...rest
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function StaggerGroup({
  children,
  className = "",
  staggerDelay = 0.08,
}: StaggerGroupProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 22 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.55, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const PARTICLE_CONFIG = [
  { left: "8%", top: "78%", size: 4, duration: 9, delay: 0 },
  { left: "16%", top: "64%", size: 3, duration: 11, delay: 1.5 },
  { left: "24%", top: "84%", size: 5, duration: 10, delay: 0.8 },
  { left: "34%", top: "72%", size: 3, duration: 12, delay: 2.2 },
  { left: "42%", top: "86%", size: 4, duration: 9.5, delay: 3.1 },
  { left: "51%", top: "74%", size: 3, duration: 11.5, delay: 0.4 },
  { left: "60%", top: "82%", size: 5, duration: 10.5, delay: 2.7 },
  { left: "69%", top: "66%", size: 3, duration: 13, delay: 1.2 },
  { left: "77%", top: "80%", size: 4, duration: 9.8, delay: 3.6 },
  { left: "85%", top: "70%", size: 5, duration: 12.5, delay: 0.9 },
  { left: "92%", top: "85%", size: 3, duration: 10.2, delay: 2.4 },
  { left: "29%", top: "55%", size: 2.5, duration: 14, delay: 4.1 },
  { left: "64%", top: "52%", size: 2.5, duration: 13.5, delay: 3.3 },
  { left: "74%", top: "48%", size: 3, duration: 15, delay: 1.9 },
];

export function GoldParticles({ className = "" }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {PARTICLE_CONFIG.map((p, idx) => (
        <span
          key={idx}
          className="gold-particle absolute rounded-full bg-[#E8D5B0]"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            boxShadow: "0 0 12px 2px rgba(232, 213, 176, 0.75)",
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
