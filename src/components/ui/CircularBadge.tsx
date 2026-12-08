"use client";

import { ArrowDown } from "lucide-react";
import { ACADEMY_CONFIG } from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function CircularBadge() {
  const { scrollTo } = useSmoothScroll();

  return (
    <button
      type="button"
      onClick={() => scrollTo("#courses")}
      aria-label="Scroll to courses"
      data-cursor="Explore"
      className="badge-rotator group relative flex h-28 w-28 items-center justify-center rounded-full border border-[#F3EFE6]/15 bg-[#0B0B0C]/70 text-[#F3EFE6] backdrop-blur-sm transition-colors duration-200 hover:border-[#D4FF3F]/60 sm:h-32 sm:w-32"
    >
      <svg
        viewBox="0 0 120 120"
        className="animate-spin-slow h-full w-full p-1.5"
        aria-hidden="true"
      >
        <defs>
          <path
            id="youvoBadgeCirclePath"
            d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <text
          fill="currentColor"
          className="font-mono text-[9.5px] uppercase tracking-[0.23em] text-[#F3EFE6]/80 transition-colors group-hover:text-[#D4FF3F]"
        >
          <textPath href="#youvoBadgeCirclePath" startOffset="0%">
            {ACADEMY_CONFIG.hero.rotatingBadgeText}
          </textPath>
        </text>
      </svg>

      <span className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-[#D4FF3F] text-[#0B0B0C] transition-transform duration-300 group-hover:scale-110">
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </span>
    </button>
  );
}
