"use client";

import Image from "next/image";
import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  type GalleryItem,
} from "@/data/content";

export function GalleryGrid() {
  const [activeCategory, setActiveCategory] =
    useState<(typeof GALLERY_CATEGORIES)[number]>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered =
    activeCategory === "All"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const handleClose = useCallback(() => setLightboxIndex(null), []);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filtered.length) % filtered.length
    );
  }, [filtered.length]);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filtered.length
    );
  }, [filtered.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIndex, handleClose, handlePrev, handleNext]);

  const aspectClass = (aspect: GalleryItem["aspect"]) => {
    if (aspect === "tall") return "aspect-[4/4.3]";
    if (aspect === "square") return "aspect-[4/3.3]";
    return "aspect-[16/10]";
  };

  return (
    <div>
      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Gallery Categories"
        className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12"
      >
        {GALLERY_CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveCategory(category);
                setLightboxIndex(null);
              }}
              className={`relative rounded-full px-5 py-2.5 text-xs sm:text-[13px] font-medium tracking-wide transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] ${
                isActive
                  ? "text-[#FFF9F0]"
                  : "text-[#30251E] bg-[#FFF9F0] border border-[#C6A15B]/30 hover:border-[#C6A15B]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="gallery-filter-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#D3B06B] via-[#C6A15B] to-[#9A7738] shadow-[0_8px_22px_-8px_rgba(154,119,56,0.55)]"
                />
              )}
              <span className="relative z-10">{category}</span>
            </button>
          );
        })}
      </div>

      {/* Masonry Layout */}
      <motion.div layout className="masonry-grid">
        <AnimatePresence mode="popLayout">
          {filtered.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              layout
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setLightboxIndex(idx)}
              className="masonry-item group relative block w-full overflow-hidden rounded-[1.5rem] border border-[#C6A15B]/25 bg-[#EFE8DC] text-left cursor-pointer shadow-[0_12px_36px_-20px_rgba(48,37,30,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]"
              aria-label={`Open ${item.title} in lightbox`}
            >
              <div className={`relative w-full overflow-hidden ${aspectClass(item.aspect)}`}>
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1D1510]/80 via-[#1D1510]/15 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-300" />

                <span className="absolute top-4 right-4 w-9 h-9 rounded-full glass-dark flex items-center justify-center text-[#FFF9F0] opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-300">
                  <Expand className="w-4 h-4" />
                </span>

                <div className="absolute bottom-0 inset-x-0 p-5 text-[#FFF9F0] translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
                  <span className="inline-block rounded-full bg-[#C6A15B]/35 backdrop-blur-sm border border-[#E8D5B0]/35 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.18em] mb-2">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl font-medium leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[11.5px] text-[#E8D5B0]/90 font-light mt-0.5">
                    {item.venue}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIndex !== null && filtered[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#1D1510]/94 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={handleClose}
            role="dialog"
            aria-modal="true"
            aria-label={filtered[lightboxIndex].title}
          >
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-5 right-5 z-20 w-11 h-11 rounded-full border border-[#E8D5B0]/35 bg-[#1D1510]/60 text-[#FFF9F0] flex items-center justify-center hover:bg-[#C6A15B] hover:text-[#1D1510] transition-colors cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              className="absolute left-3 sm:left-6 z-20 w-11 h-11 rounded-full border border-[#E8D5B0]/35 bg-[#1D1510]/60 text-[#FFF9F0] flex items-center justify-center hover:bg-[#C6A15B] hover:text-[#1D1510] transition-colors cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="absolute right-3 sm:right-6 z-20 w-11 h-11 rounded-full border border-[#E8D5B0]/35 bg-[#1D1510]/60 text-[#FFF9F0] flex items-center justify-center hover:bg-[#C6A15B] hover:text-[#1D1510] transition-colors cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <motion.div
              key={filtered[lightboxIndex].id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl"
            >
              <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[#C6A15B]/35 bg-[#1D1510] shadow-2xl">
                <Image
                  src={filtered[lightboxIndex].src}
                  alt={filtered[lightboxIndex].alt}
                  fill
                  sizes="(max-width: 1200px) 95vw, 1024px"
                  className="object-contain"
                  priority
                />
              </div>
              <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[#FFF9F0] px-1">
                <div>
                  <h4 className="font-serif text-xl font-medium">
                    {filtered[lightboxIndex].title}
                  </h4>
                  <p className="text-xs text-[#E8D5B0]/90">
                    {filtered[lightboxIndex].venue} · {filtered[lightboxIndex].category}
                  </p>
                </div>
                <span className="text-xs text-[#EFE8DC]/70 font-mono">
                  {lightboxIndex + 1} / {filtered.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
