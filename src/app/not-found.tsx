import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="min-h-[82vh] flex items-center justify-center bg-[#F8F4ED] px-6 py-32">
      <div className="max-w-lg text-center glass-light rounded-3xl p-10 sm:p-14 shadow-[0_20px_60px_-20px_rgba(48,37,30,0.14)]">
        <div className="mx-auto w-14 h-14 rounded-full bg-[#F3E9D4] border border-[#C6A15B]/35 flex items-center justify-center text-[#9A7738] mb-6">
          <Compass className="w-6 h-6" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#7A5C27] font-medium mb-2">
          Error 404
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#30251E] font-medium mb-4">
          This Hall Could Not Be Found
        </h1>
        <p className="text-sm text-[#5C4B3F] leading-relaxed font-light mb-8">
          The page or venue you were looking for may have moved. Explore our
          signature halls or return to the Grand Moments homepage.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Return Home
          </Link>
          <Link
            href="/halls"
            className="inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/45 px-6 py-3 text-sm font-medium text-[#30251E] hover:bg-[#FFF9F0] transition-colors"
          >
            Explore Venues
          </Link>
        </div>
      </div>
    </section>
  );
}
