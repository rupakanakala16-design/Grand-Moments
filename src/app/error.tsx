"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, Home } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Grand Moments runtime error:", error);
  }, [error]);

  return (
    <section className="min-h-[75vh] flex items-center justify-center bg-[#F8F4ED] px-6 py-32">
      <div className="max-w-lg text-center glass-light rounded-3xl p-10 sm:p-12 shadow-[0_20px_60px_-20px_rgba(48,37,30,0.14)]">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#7A5C27] font-medium mb-2">
          Temporary Interruption
        </p>
        <h1 className="font-serif text-3xl text-[#30251E] font-medium mb-3">
          Something Went Wrong
        </h1>
        <p className="text-sm text-[#5C4B3F] font-light leading-relaxed mb-8">
          We encountered an unexpected error while loading this page. Please try
          again or navigate back to the home page.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/45 px-6 py-3 text-sm font-medium text-[#30251E] hover:bg-[#FFF9F0] transition-colors"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
