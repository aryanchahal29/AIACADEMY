"use client";

import { ArrowDown } from "lucide-react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function CircularBadge() {
  const { scrollTo } = useSmoothScroll();

  return (
    <a
      href="#courses"
      onClick={(e) => {
        e.preventDefault();
        scrollTo("#courses");
      }}
      aria-label="Scroll to courses"
      className="badge-rotator group relative inline-flex h-[120px] w-[120px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0B0B0C]/80 text-[#F3EFE6] backdrop-blur-sm transition-transform duration-200 sm:h-[160px] sm:w-[160px]"
    >
      <svg
        viewBox="0 0 160 160"
        width="160"
        height="160"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <path
            id="youvoBadgeCirclePath"
            d="M 80, 80 m -62, 0 a 62,62 0 1,1 124,0 a 62,62 0 1,1 -124,0"
          />
        </defs>

        {/* Outer ring: 1px circle at r = 78, ivory 30% */}
        <circle
          cx="80"
          cy="80"
          r="78"
          fill="none"
          stroke="#F3EFE6"
          strokeOpacity="0.3"
          strokeWidth="1"
        />

        {/* Rotating text group only (28s linear infinite, centered at 80,80) */}
        <g className="badge-spin-group" aria-hidden="true">
          <text
            fill="#F3EFE6"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "14px",
              fontWeight: 500,
              letterSpacing: "0.06em",
            }}
          >
            <textPath
              href="#youvoBadgeCirclePath"
              startOffset="0%"
              textLength="389.6"
              lengthAdjust="spacing"
            >
              {"LEARN AI "}
              <tspan fill="#D4FF3F">&#8226;</tspan>
              {" BUILD AI "}
              <tspan fill="#D4FF3F">&#8226;</tspan>
              {" LEAD WITH AI "}
              <tspan fill="#D4FF3F">&#8226;</tspan>
              {"\u00A0"}
            </textPath>
          </text>
        </g>
      </svg>

      {/* Stationary 56px Volt disc with Ink arrow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute flex h-11 w-11 items-center justify-center rounded-full bg-[#D4FF3F] text-[#0B0B0C] transition-transform duration-300 group-hover:scale-105 sm:h-[56px] sm:w-[56px]"
      >
        <ArrowDown className="h-5 w-5" aria-hidden="true" />
      </span>
    </a>
  );
}
