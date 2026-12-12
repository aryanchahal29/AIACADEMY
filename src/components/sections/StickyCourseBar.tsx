"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  ACADEMY_CONFIG,
  IS_DRAFT_MODE,
  type CourseId,
} from "@/config/academy";
import { trackEvent } from "@/lib/analytics";

gsap.registerPlugin(ScrollTrigger);

interface StickyCourseBarProps {
  hidden?: boolean;
  courseId?: CourseId | null;
  onEnroll: (courseId: CourseId, source?: string) => void;
}

function formatStartPhrase(
  nextStartDate: string,
  cohortStartIso: string | null
): string | null {
  if (cohortStartIso && cohortStartIso.trim()) {
    const ms = Date.parse(cohortStartIso);
    if (!Number.isNaN(ms)) {
      if (ms <= Date.now()) {
        return ACADEMY_CONFIG.cohort.isOpen
          ? "cohort started"
          : "waitlist open";
      }
      const formatted = new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "short",
      }).format(new Date(ms));
      return `starts ${formatted}`;
    }
  }

  const hasBracket = /\[[^\]]+\]/.test(nextStartDate);
  if (!hasBracket || IS_DRAFT_MODE) {
    const cleaned = nextStartDate.trim();
    if (!cleaned) return null;
    return cleaned.toLowerCase().startsWith("starts ")
      ? `starts ${cleaned.slice(7)}`
      : cleaned;
  }

  return null;
}

export function StickyCourseBar({
  hidden = false,
  courseId,
  onEnroll,
}: StickyCourseBarProps) {
  const [visibleOnScroll, setVisibleOnScroll] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const coursesEl = document.getElementById("courses");
    const finalCtaEl = document.getElementById("final-cta");
    if (!coursesEl || !finalCtaEl) return;

    const st = ScrollTrigger.create({
      trigger: coursesEl,
      start: "bottom 140px",
      endTrigger: finalCtaEl,
      end: "top 65%",
      onToggle: (self) => setVisibleOnScroll(self.isActive),
      onRefresh: (self) => setVisibleOnScroll(self.isActive),
    });

    return () => st.kill();
  }, []);

  const activeCourseId: CourseId = courseId ?? "essentials";
  const course =
    ACADEMY_CONFIG.courses.items.find((c) => c.id === activeCourseId) ??
    ACADEMY_CONFIG.courses.items[0];

  const startPhrase = formatStartPhrase(
    course.nextStartDate,
    course.cohortStartIso
  );
  const ctaLabel = ACADEMY_CONFIG.cohort.isOpen
    ? ACADEMY_CONFIG.nav.ctaLabel
    : ACADEMY_CONFIG.nav.waitlistLabel;

  const shouldShow = visibleOnScroll && !hidden;

  return (
    <div
      aria-hidden={!shouldShow}
      inert={!shouldShow}
      className="academy-nav pointer-events-none fixed top-[76px] right-0 left-0 z-40 hidden lg:block"
    >
      <div className="youvo-container flex justify-center">
        <AnimatePresence>
          {shouldShow && (
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -14 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -12 }
              }
              transition={{
                duration: prefersReducedMotion ? 0 : 0.32,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                backgroundColor: "var(--nav-bg)",
                color: "var(--nav-fg)",
                borderColor: "var(--nav-border)",
              }}
              className="academy-nav-surface pointer-events-auto inline-flex items-center gap-[var(--space-16)] rounded-full border py-[6px] pr-[6px] pl-[var(--space-20)] shadow-[0_10px_28px_rgba(0,0,0,0.16)] backdrop-blur-2xl"
            >
              <p className="text-[15px] font-medium whitespace-nowrap">
                <span>{course.title}</span>
                {startPhrase && (
                  <span className="opacity-80"> · {startPhrase}</span>
                )}
              </p>

              <button
                type="button"
                tabIndex={shouldShow ? 0 : -1}
                onClick={() => {
                  trackEvent("cta_click", {
                    location: "desktop_sticky_bar",
                    courseId: course.id,
                    label: ctaLabel,
                  });
                  onEnroll(course.id, "desktop_sticky_bar");
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#D4FF3F] px-[var(--space-16)] py-[6px] text-[15px] font-semibold text-[#0B0B0C] transition-transform duration-200 [@media(hover:hover)]:hover:scale-[1.03] motion-reduce:transition-none motion-reduce:transform-none"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
