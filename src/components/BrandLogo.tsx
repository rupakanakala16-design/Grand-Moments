import Link from "next/link";

interface BrandLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandLogo({
  variant = "dark",
  size = "md",
  className = "",
}: BrandLogoProps) {
  const iconSize = size === "sm" ? 34 : size === "lg" ? 48 : 40;
  const titleSize =
    size === "sm"
      ? "text-base tracking-[0.2em]"
      : size === "lg"
      ? "text-2xl tracking-[0.22em]"
      : "text-lg tracking-[0.2em]";
  const subSize =
    size === "sm" ? "text-[9px]" : size === "lg" ? "text-[11px]" : "text-[9.5px]";

  const titleColor = variant === "light" ? "text-[#FFF9F0]" : "text-[#30251E]";
  const subColor =
    variant === "light" ? "text-[#E8D5B0]" : "text-[#7A5C27]";
  const strokeColor = variant === "light" ? "#E8D5B0" : "#C6A15B";
  const accentColor = variant === "light" ? "#C6A15B" : "#9A7738";

  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] rounded-md ${className}`}
      aria-label="Grand Moments Home"
    >
      <span
        className="relative flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105"
        style={{ width: iconSize, height: iconSize }}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M24 3L43 14V34L24 45L5 34V14L24 3Z"
            stroke={strokeColor}
            strokeWidth="1.4"
          />
          <path
            d="M24 7.5L39 16.2V31.8L24 40.5L9 31.8V16.2L24 7.5Z"
            stroke={accentColor}
            strokeWidth="0.9"
            strokeDasharray="2 2"
            opacity="0.85"
          />
          <circle cx="24" cy="3" r="1.6" fill={strokeColor} />
          <circle cx="24" cy="45" r="1.6" fill={strokeColor} />
          <text
            x="24"
            y="29"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontSize="14.5"
            fontWeight="600"
            letterSpacing="0.5"
            fill={variant === "light" ? "#FFF9F0" : "#30251E"}
          >
            GM
          </text>
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif font-semibold uppercase ${titleSize} ${titleColor}`}
        >
          Grand Moments
        </span>
        <span
          className={`mt-1 uppercase tracking-[0.32em] font-medium ${subSize} ${subColor}`}
        >
          Function Halls
        </span>
      </span>
    </Link>
  );
}
