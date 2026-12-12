"use client";

import { ArrowRight } from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { trackEvent } from "@/lib/analytics";

interface MobileEnrollBarProps {
  hidden: boolean;
  courseId?: CourseId | null;
  onEnroll: (courseId: CourseId, source?: string) => void;
}

export function MobileEnrollBar({
  hidden,
  courseId,
  onEnroll,
}: MobileEnrollBarProps) {
  if (hidden) return null;

  const targetCourseId: CourseId = courseId ?? "essentials";
  const ctaLabel = ACADEMY_CONFIG.cohort.isOpen
    ? ACADEMY_CONFIG.nav.ctaLabel
    : ACADEMY_CONFIG.nav.waitlistLabel;

  return (
    <div
      data-theme="dark"
      className="theme-dark fixed right-0 bottom-0 left-0 z-40 border-t border-[#F3EFE6]/15 bg-[#0B0B0C]/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-medium text-[#F3EFE6]">
            {ACADEMY_CONFIG.cohort.isOpen
              ? "Two live courses · Cohort open"
              : "Cohort closed · Next dates soon"}
          </p>
          <p className="truncate text-[15px] text-[#C9C5BA]">
            Essentials & Mastery
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            trackEvent("cta_click", {
              location: "mobile_sticky_bar",
              courseId: targetCourseId,
              label: ctaLabel,
            });
            onEnroll(targetCourseId, "mobile_sticky_bar");
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#D4FF3F] px-5 py-2.5 text-[15px] font-semibold text-[#0B0B0C]"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
