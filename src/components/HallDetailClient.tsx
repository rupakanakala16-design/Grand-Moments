"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Expand, ChevronLeft, ChevronRight } from "lucide-react";

interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
}

export function HallGalleryClient({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const prev = () => setActive((p) => (p - 1 + images.length) % images.length);
  const next = () => setActive((p) => (p + 1) % images.length);

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/9.5] w-full rounded-[1.75rem] overflow-hidden border border-[#C6A15B]/30 bg-[#EFE8DC] shadow-[0_20px_55px_-22px_rgba(48,37,30,0.22)] group">
        <AnimatePresence mode="wait">
          <motion.div
            key={images[active].src}
            initial={{ opacity: 0.4, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.4 }}
            className="relative w-full h-full"
          >
            <Image
              src={images[active].src}
              alt={images[active].alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-[#1D1510]/70 via-transparent to-transparent pointer-events-none" />

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="absolute top-4 right-4 glass-dark rounded-full px-3.5 py-2 text-xs text-[#FFF9F0] inline-flex items-center gap-1.5 hover:bg-[#C6A15B] hover:text-[#1D1510] transition-colors cursor-pointer"
          aria-label="Expand photograph"
        >
          <Expand className="w-3.5 h-3.5" />
          View Full
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass-dark text-[#FFF9F0] flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-[#C6A15B] hover:text-[#1D1510] transition-all cursor-pointer"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass-dark text-[#FFF9F0] flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-[#C6A15B] hover:text-[#1D1510] transition-all cursor-pointer"
              aria-label="Next photo"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <p className="absolute bottom-4 left-5 right-5 text-xs sm:text-sm text-[#FFF9F0]/95 font-light">
          {images[active].caption}
        </p>
      </div>

      {/* Thumbnails */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {images.map((img, i) => (
          <button
            key={img.src + i}
            type="button"
            onClick={() => setActive(i)}
            className={`relative aspect-[16/10] rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
              active === i
                ? "border-[#C6A15B] shadow-[0_8px_22px_-8px_rgba(154,119,56,0.5)]"
                : "border-transparent opacity-70 hover:opacity-100"
            }`}
            aria-label={`View image ${i + 1}: ${img.caption}`}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(max-width: 768px) 33vw, 22vw"
              className="object-cover"
            />
          </button>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-[#1D1510]/94 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-5 right-5 w-11 h-11 rounded-full border border-[#E8D5B0]/35 bg-[#1D1510]/60 text-[#FFF9F0] flex items-center justify-center hover:bg-[#C6A15B] hover:text-[#1D1510] transition-colors cursor-pointer"
              aria-label="Close fullscreen image"
            >
              <X className="w-5 h-5" />
            </button>
            <div
              className="relative w-full max-w-5xl aspect-[16/10]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={images[active].src}
                alt={images[active].alt}
                fill
                sizes="95vw"
                className="object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
