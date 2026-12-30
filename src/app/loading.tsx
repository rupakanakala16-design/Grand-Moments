export default function Loading() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#F8F4ED] px-6 py-24">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-[#C6A15B]/20" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#C6A15B] animate-spin" />
        <span className="font-serif text-lg font-semibold text-[#7A5C27]">
          GM
        </span>
      </div>
      <p className="mt-5 text-[11px] uppercase tracking-[0.3em] text-[#7A5C27] font-medium">
        Preparing Grand Moments
      </p>
    </div>
  );
}
