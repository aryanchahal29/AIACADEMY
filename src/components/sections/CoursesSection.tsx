"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  Check,
  Compass,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
import {
  ACADEMY_CONFIG,
  resolveConfigCopy,
  resolveWhatsappUrl,
  type CourseConfig,
  type CourseId,
} from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { TextReveal } from "@/components/ui/TextReveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Orbit } from "@/components/three/Orbit";
import { PathStairs } from "@/components/three/PathStairs";
import { OrbitViewSlot } from "@/components/three/SharedWebGLRoot";
import { trackEvent } from "@/lib/analytics";

gsap.registerPlugin(ScrollTrigger);

interface CoursesSectionProps {
  onEnroll: (courseId: CourseId, source?: string) => void;
  recommendedCourseId?: CourseId | null;
  highlightedCourseId?: CourseId | null;
  onRecommendCourse?: (courseId: CourseId | null) => void;
}

function CohortCountdown({ startIso }: { startIso: string | null }) {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!startIso || !startIso.trim()) {
      const raf = window.requestAnimationFrame(() => setLabel(null));
      return () => window.cancelAnimationFrame(raf);
    }
    const targetMs = Date.parse(startIso);
    if (Number.isNaN(targetMs)) {
      const raf = window.requestAnimationFrame(() => setLabel(null));
      return () => window.cancelAnimationFrame(raf);
    }

    let timeoutId: number | undefined;
    const compute = () => {
      const diffMs = targetMs - Date.now();
      if (diffMs <= 0) {
        setLabel(
          ACADEMY_CONFIG.cohort.isOpen ? "Cohort started" : "Join the waitlist"
        );
        return;
      }
      if (diffMs < 60_000) {
        setLabel("< 1m");
      } else {
        const totalMins = Math.floor(diffMs / 60000);
        const days = Math.floor(totalMins / (60 * 24));
        const hours = Math.floor((totalMins % (60 * 24)) / 60);
        const mins = totalMins % 60;
        const d = String(days);
        const h = String(hours).padStart(2, "0");
        const m = String(mins).padStart(2, "0");
        setLabel(`${d}d ${h}h ${m}m`);
      }
      const nextDelay =
        diffMs <= 120_000
          ? Math.min(5000, diffMs + 50)
          : Math.min(30000, diffMs - 120_000);
      timeoutId = window.setTimeout(compute, Math.max(250, nextDelay));
    };

    const raf = window.requestAnimationFrame(compute);
    return () => {
      window.cancelAnimationFrame(raf);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [startIso]);

  if (!label) return null;

  return (
    <span className="type-number inline-flex items-center rounded-full border border-current/20 px-[var(--space-12)] py-[var(--space-4)]">
      {label}
    </span>
  );
}

function SeatsLeftBar({
  seatsLeft,
  totalSeats,
  isDark,
}: {
  seatsLeft: number | null;
  totalSeats: number | null;
  isDark: boolean;
}) {
  const fillRef = useRef<HTMLDivElement | null>(null);

  const hasValidSeats =
    typeof totalSeats === "number" &&
    totalSeats > 0 &&
    typeof seatsLeft === "number" &&
    seatsLeft >= 0;

  const safeLeft = hasValidSeats ? Math.min(totalSeats, seatsLeft) : 0;
  const ratio = hasValidSeats
    ? safeLeft === 0
      ? 0
      : Math.max(0.04, safeLeft / totalSeats)
    : 0;

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill || !hasValidSeats) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      fill.style.transform = `scaleX(${ratio.toFixed(4)})`;
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        fill,
        { scaleX: 0 },
        {
          scaleX: ratio,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: fill,
            start: "top 92%",
            once: true,
          },
        }
      );
    }, fill);

    return () => ctx.revert();
  }, [hasValidSeats, ratio]);

  if (!hasValidSeats) return null;

  return (
    <div className="mt-[var(--space-16)]">
      <div className="type-meta-medium flex items-center justify-between">
        <span className={isDark ? "text-[#C9C5BA]" : "text-[#4A463F]"}>
          {safeLeft} of {totalSeats} seats left
        </span>
      </div>
      <div
        aria-hidden="true"
        className={`mt-[var(--space-8)] h-[5px] w-full overflow-hidden rounded-full ${
          isDark ? "bg-[#F3EFE6]/15" : "bg-[#0B0B0C]/14"
        }`}
      >
        <div
          ref={fillRef}
          style={{ transform: `scaleX(${ratio.toFixed(4)})` }}
          className={`h-full w-full origin-left rounded-full ${
            isDark ? "bg-[#D4FF3F]" : "bg-[#0B0B0C]"
          }`}
        />
      </div>
    </div>
  );
}

function TiltCourseCard({
  course,
  variant,
  index,
  isRecommended,
  isHighlighted = false,
  onEnroll,
}: {
  course: CourseConfig;
  variant: "light" | "dark";
  index: number;
  isRecommended: boolean;
  isHighlighted?: boolean;
  onEnroll: (courseId: CourseId, source?: string) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const badgeLayerRef = useRef<HTMLDivElement | null>(null);
  const titleLayerRef = useRef<HTMLDivElement | null>(null);
  const priceLayerRef = useRef<HTMLDivElement | null>(null);
  const buttonLayerRef = useRef<HTMLDivElement | null>(null);

  const springRef = useRef({
    rx: 0,
    ry: 0,
    vx: 0,
    vy: 0,
    zFactor: 0,
    vz: 0,
    targetX: 0,
    targetY: 0,
    hovering: false,
  });

  // Entry reveal: translateY(40px) -> 0 + opacity with progressive-enhancement fail-safe
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) return;

    let tween: gsap.core.Tween | null = null;
    let failSafe: number | undefined;

    const ctx = gsap.context(() => {
      tween = gsap.from(el, {
        y: 40,
        opacity: 0,
        duration: 0.78,
        delay: index * 0.07,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true,
          onEnter: () => {
            if (failSafe !== undefined) {
              window.clearTimeout(failSafe);
              failSafe = undefined;
            }
          },
        },
      });
    }, el);

    failSafe = window.setTimeout(() => {
      const currentRect = el.getBoundingClientRect();
      if (
        currentRect.top < window.innerHeight * 0.96 &&
        el.style.opacity === "0"
      ) {
        tween?.kill();
        el.style.opacity = "1";
        el.style.transform = "";
      }
    }, 1800);

    return () => {
      if (failSafe !== undefined) window.clearTimeout(failSafe);
      ctx.revert();
    };
  }, [index]);

  // Spring-eased 3D tilt (max 5 deg) & layered Z separation on pointer-fine devices only
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!fine || reduced) return;

    let rafId = 0;
    let active = false;

    const resetFlat = () => {
      card.style.transform = "";
      card.style.willChange = "";
      if (badgeLayerRef.current) badgeLayerRef.current.style.transform = "";
      if (titleLayerRef.current) titleLayerRef.current.style.transform = "";
      if (priceLayerRef.current) priceLayerRef.current.style.transform = "";
      if (buttonLayerRef.current) buttonLayerRef.current.style.transform = "";
    };

    const applyTransforms = (rawRx: number, rawRy: number, rawZ: number) => {
      const rx = Math.max(-5, Math.min(5, rawRx));
      const ry = Math.max(-5, Math.min(5, rawRy));
      const z = Math.max(0, Math.min(1, rawZ));
      const liftY = -4 * z;
      card.style.transform = `perspective(1200px) translate3d(0, ${liftY.toFixed(
        2
      )}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

      // Exact Z depth hierarchy: badge 40px, title 24px, price 16px, button 32px
      if (badgeLayerRef.current) {
        badgeLayerRef.current.style.transform = `translateZ(${(40 * z).toFixed(
          1
        )}px)`;
      }
      if (titleLayerRef.current) {
        titleLayerRef.current.style.transform = `translateZ(${(24 * z).toFixed(
          1
        )}px)`;
      }
      if (priceLayerRef.current) {
        priceLayerRef.current.style.transform = `translateZ(${(16 * z).toFixed(
          1
        )}px)`;
      }
      if (buttonLayerRef.current) {
        buttonLayerRef.current.style.transform = `translateZ(${(32 * z).toFixed(
          1
        )}px)`;
      }
    };

    const tick = () => {
      const s = springRef.current;
      const stiffness = 0.14;
      const damping = 0.72;

      const tx = s.hovering ? s.targetX : 0;
      const ty = s.hovering ? s.targetY : 0;
      const tz = s.hovering ? 1 : 0;

      s.vx = (s.vx + (tx - s.rx) * stiffness) * damping;
      s.vy = (s.vy + (ty - s.ry) * stiffness) * damping;
      s.vz = (s.vz + (tz - s.zFactor) * 0.16) * 0.72;

      s.rx += s.vx;
      s.ry += s.vy;
      s.zFactor += s.vz;

      const settled =
        Math.abs(tx - s.rx) < 0.015 &&
        Math.abs(ty - s.ry) < 0.015 &&
        Math.abs(tz - s.zFactor) < 0.005 &&
        Math.abs(s.vx) < 0.015 &&
        Math.abs(s.vy) < 0.015 &&
        Math.abs(s.vz) < 0.005;

      if (settled) {
        s.rx = tx;
        s.ry = ty;
        s.vx = 0;
        s.vy = 0;
        s.zFactor = tz;
        s.vz = 0;
        if (s.hovering) {
          applyTransforms(tx, ty, tz);
          card.style.willChange = "";
        } else {
          resetFlat();
        }
        active = false;
        rafId = 0;
        return;
      }

      card.style.willChange = "transform";
      applyTransforms(s.rx, s.ry, s.zFactor);

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!active) {
        active = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const px = Math.max(
        0,
        Math.min(1, (e.clientX - rect.left) / rect.width)
      );
      const py = Math.max(
        0,
        Math.min(1, (e.clientY - rect.top) / rect.height)
      );

      // Up to 5 degrees tilt toward pointer
      springRef.current.targetY = Math.max(-5, Math.min(5, (px - 0.5) * 10));
      springRef.current.targetX = Math.max(-5, Math.min(5, -(py - 0.5) * 10));
      springRef.current.hovering = true;
      startLoop();

      if (sheenRef.current) {
        const sheenColor =
          variant === "dark"
            ? "rgba(255, 253, 248, 0.22)"
            : "rgba(255, 255, 255, 0.45)";
        sheenRef.current.style.opacity = "1";
        sheenRef.current.style.background = `radial-gradient(520px circle at ${(
          px * 100
        ).toFixed(1)}% ${(py * 100).toFixed(
          1
        )}%, ${sheenColor}, transparent 68%)`;
      }
    };

    const onPointerLeave = () => {
      springRef.current.hovering = false;
      startLoop();
      if (sheenRef.current) {
        sheenRef.current.style.opacity = "0";
      }
    };

    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
      resetFlat();
    };
  }, [variant]);

  const isDark = variant === "dark";
  const resolvedWeeks = resolveConfigCopy(course.durationWeeks);
  const { scrollTo } = useSmoothScroll();
  const ctaLabel = ACADEMY_CONFIG.cohort.isOpen
    ? course.ctaLabel
    : ACADEMY_CONFIG.nav.waitlistLabel;

  const showHighlightRing = isRecommended || isHighlighted;

  const recommendedRingClass = showHighlightRing
    ? isDark
      ? "ring-2 ring-[#D4FF3F] shadow-[0_0_0_4px_rgba(212,255,63,0.16),0_22px_48px_rgba(0,0,0,0.45)]"
      : "ring-2 ring-[#D4FF3F] shadow-[0_0_0_4px_rgba(212,255,63,0.28),0_20px_44px_rgba(11,11,12,0.08)]"
    : "";

  const cardSurfaceClass = isDark
    ? `border-[#0B0B0C] bg-[#0B0B0C] text-[#F3EFE6] ${
        !showHighlightRing
          ? "[@media(hover:hover)]:hover:shadow-[0_22px_48px_rgba(0,0,0,0.45)]"
          : ""
      }`
    : `border-[#0B0B0C]/16 bg-[#FAF7F0] text-[#2A2823] ${
        !showHighlightRing
          ? "[@media(hover:hover)]:hover:shadow-[0_20px_44px_rgba(11,11,12,0.08)]"
          : ""
      }`;

  return (
    <article
      id={`course-card-${course.id}`}
      ref={cardRef}
      style={{
        transformStyle: "preserve-3d",
        backfaceVisibility: "hidden",
      }}
      className={`${
        isDark ? "theme-dark" : "theme-light"
      } relative flex h-full flex-col justify-between rounded-[var(--radius-card)] border p-[var(--space-24)] transition-shadow duration-200 motion-reduce:transition-none motion-reduce:transform-none md:p-[40px] ${cardSurfaceClass} ${recommendedRingClass}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[var(--radius-card)]"
      >
        <div
          ref={sheenRef}
          className="absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 motion-reduce:transition-none"
        />
      </div>

      <div
        style={{ transformStyle: "preserve-3d" }}
        className="relative z-10 flex h-full flex-col justify-between"
      >
        <div style={{ transformStyle: "preserve-3d" }}>
          {/* Label / Badge row (40px translateZ on hover, 0px flat at rest) */}
          <div
            ref={badgeLayerRef}
            style={{ backfaceVisibility: "hidden" }}
            className="flex flex-wrap items-center justify-between gap-[var(--space-12)] border-b border-current/14 pb-[var(--space-16)]"
          >
            <div className="flex flex-wrap items-center gap-[var(--space-8)]">
              <span
                className={`type-label ${
                  isDark ? "text-[#B5B1A6]" : "text-[#5B574E]"
                }`}
              >
                {course.number} {course.badge}
              </span>
              {isRecommended && (
                <span className="type-label rounded-full bg-[#D4FF3F] px-[var(--space-12)] py-[2px] text-[#0B0B0C]">
                  Recommended
                </span>
              )}
            </div>
            <div
              className={`type-meta-medium flex flex-col items-start sm:items-end ${
                isDark ? "text-[#C9C5BA]" : "text-[#4A463F]"
              }`}
            >
              <span>
                {course.duration}
                {resolvedWeeks ? ` · ${resolvedWeeks}` : ""} · {course.format}
              </span>
              {ACADEMY_CONFIG.toolsLibrary.enabled && course.toolLibraryLabel && (
                <a
                  href="#tools"
                  onClick={(event) => {
                    event.stopPropagation();
                    event.preventDefault();
                    scrollTo("#tools");
                  }}
                  className={`underline decoration-current/40 underline-offset-4 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isDark
                      ? "hover:text-[#F3EFE6] focus-visible:outline-[#F3EFE6]"
                      : "hover:text-[#0B0B0C] focus-visible:outline-[#0B0B0C]"
                  }`}
                >
                  {course.toolLibraryLabel}
                </a>
              )}
            </div>
          </div>

          {/* Title (24px translateZ on hover, 0px flat at rest) */}
          <div
            ref={titleLayerRef}
            style={{ backfaceVisibility: "hidden" }}
            className="mt-[var(--space-24)]"
          >
            <h3
              className={`type-display-m ${
                isDark ? "text-[#F3EFE6]" : "text-[#0B0B0C]"
              }`}
            >
              {course.title}
            </h3>
          </div>

          {/* Tagline */}
          <p
            className={`type-lead mt-[var(--space-16)] ${
              isDark ? "text-[#C9C5BA]" : "text-[#4A463F]"
            }`}
          >
            {course.tagline}
          </p>

          {/* Outcomes & Audience */}
          <div className="mt-[var(--space-32)] space-y-[var(--space-16)] border-y border-current/14 py-[var(--space-24)]">
            <p className="type-body">{course.audience}</p>
            {course.notForYouNote && (
              <p
                className={`type-meta-medium ${
                  isDark ? "text-[#C9C5BA]" : "text-[#4A463F]"
                }`}
              >
                {course.notForYouNote}
              </p>
            )}
            {course.prerequisite && (
              <p className="type-meta rounded-[var(--radius-panel)] border border-[#D4FF3F]/30 bg-[#141418] px-[var(--space-16)] py-[var(--space-12)] text-[#D4FF3F]">
                {course.prerequisite.toLowerCase().startsWith("no prerequisite")
                  ? course.prerequisite
                  : `Prerequisite: ${course.prerequisite}`}
              </p>
            )}

            <ul className="space-y-[var(--space-12)] pt-[var(--space-8)]">
              {course.outcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="type-body flex items-start gap-[var(--space-12)]"
                >
                  <span
                    className={`mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                      isDark
                        ? "bg-[#D4FF3F] text-[#0B0B0C]"
                        : "bg-[#0B0B0C] text-[#F3EFE6]"
                    }`}
                  >
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <span className={isDark ? "text-[#F3EFE6]" : "text-[#2A2823]"}>
                    {outcome}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Price (16px Z) + Countdown + Seats Bar + CTA Button (32px Z) */}
        <div
          style={{ transformStyle: "preserve-3d" }}
          className="mt-[var(--space-32)]"
        >
          <div
            style={{ transformStyle: "preserve-3d" }}
            className="flex flex-wrap items-center justify-between gap-[var(--space-16)]"
          >
            <div
              ref={priceLayerRef}
              style={{ backfaceVisibility: "hidden" }}
            >
              <div className="flex flex-wrap items-center gap-[var(--space-12)]">
                <span
                  className={`type-price ${
                    isDark ? "text-[#F3EFE6]" : "text-[#0B0B0C]"
                  }`}
                >
                  {course.priceDisplay}
                </span>
                <CohortCountdown startIso={course.cohortStartIso} />
              </div>
              <p
                className={`type-meta-medium mt-[var(--space-8)] ${
                  isDark ? "text-[#D4FF3F]" : "text-[#2A2823]"
                }`}
              >
                {course.nextStartDate}
              </p>
            </div>

            <div
              ref={buttonLayerRef}
              style={{ backfaceVisibility: "hidden" }}
            >
              <MagneticButton
                onClick={() => {
                  trackEvent("cta_click", {
                    location: "course_card",
                    courseId: course.id,
                    label: ctaLabel,
                  });
                  onEnroll(course.id, "course_card");
                }}
                wipeVariant={isDark ? "ink" : "volt"}
                className={`type-ui-strong inline-flex items-center rounded-full px-[var(--space-24)] py-[var(--space-16)] transition-colors ${
                  isDark
                    ? "bg-[#D4FF3F] text-[#0B0B0C]"
                    : "bg-[#0B0B0C] text-[#F3EFE6]"
                }`}
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>

          <SeatsLeftBar
            seatsLeft={course.seatsLeft}
            totalSeats={course.totalSeats}
            isDark={isDark}
          />

          <div
            className={`type-meta mt-[var(--space-16)] space-y-[var(--space-4)] ${
              isDark ? "text-[#C9C5BA]" : "text-[#4A463F]"
            }`}
          >
            <p>{course.inclusionsLine}</p>
            <p>
              {course.refundLine} · {course.paymentOptionsLine}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

type CodingLevel = "none" | "basic" | "pro";
type GoalType = "productivity" | "products" | "both";
type WeeklyHours = "light" | "deep";

function CourseSelectorWidget({
  onEnroll,
  onRecommendCourse,
}: {
  onEnroll: (courseId: CourseId, source?: string) => void;
  onRecommendCourse?: (courseId: CourseId | null) => void;
}) {
  const { scrollTo } = useSmoothScroll();
  const [coding, setCoding] = useState<CodingLevel | null>(null);
  const [goal, setGoal] = useState<GoalType | null>(null);
  const [hours, setHours] = useState<WeeklyHours | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const recommendation = useMemo(() => {
    if (!coding || !goal || !hours) return null;

    if (goal === "products" || goal === "both") {
      if (coding === "none" && hours === "light") {
        return {
          courseId: "essentials" as CourseId,
          title: "Start with AI Essentials, then continue at Mastery Part B",
          reason:
            "You want to build, and that's the right goal. With no coding yet and about 3 to 4 hours a week, start with Essentials, then continue at Mastery Part B.",
        };
      }

      return {
        courseId: "mastery" as CourseId,
        title: "AI Mastery",
        reason:
          "Choose AI Mastery. It includes all of Essentials, then teaches you to build and ship AI products with code. Python starts from zero.",
      };
    }

    return {
      courseId: "essentials" as CourseId,
      title: "AI Essentials",
      reason:
        "Start with AI Essentials. You'll use AI properly and automate your work without code. You can move on to Mastery Part B whenever you're ready.",
    };
  }, [coding, goal, hours]);

  const onRecommendCourseRef = useRef(onRecommendCourse);
  useEffect(() => {
    onRecommendCourseRef.current = onRecommendCourse;
  }, [onRecommendCourse]);

  const didMountRef = useRef(false);
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      if (!recommendation) return;
    }
    onRecommendCourseRef.current?.(
      recommendation ? recommendation.courseId : null
    );
    if (recommendation) {
      trackEvent("quiz_complete", {
        recommendedCourse: recommendation.courseId,
        coding: coding ?? "",
        goal: goal ?? "",
        hours: hours ?? "",
      });
    }
    const tid = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 320);
    return () => window.clearTimeout(tid);
  }, [recommendation, coding, goal, hours]);

  const reset = () => {
    setCoding(null);
    setGoal(null);
    setHours(null);
  };

  const whatsappUrl = resolveWhatsappUrl(ACADEMY_CONFIG.brand.whatsappUrl);
  const ctaLabel = ACADEMY_CONFIG.cohort.isOpen
    ? "Enroll"
    : ACADEMY_CONFIG.nav.waitlistLabel;

  return (
    <div
      id="course-selector-quiz"
      className="mt-[var(--space-56)] rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card)]/95 p-[var(--space-24)] transition-[transform,box-shadow] duration-200 [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_18px_40px_rgba(11,11,12,0.06)] motion-reduce:transition-none motion-reduce:transform-none md:p-[40px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-[var(--space-16)] border-b border-[var(--surface-border)] pb-[var(--space-24)]">
        <div className="flex items-start gap-[var(--space-16)]">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B0B0C] text-[#D4FF3F]">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="type-title-l text-[#2A2823]">
              {ACADEMY_CONFIG.courses.selector.title}
            </h3>
            <p className="type-body mt-[var(--space-8)] text-[#4A463F]">
              {ACADEMY_CONFIG.courses.selector.subtitle}
            </p>
          </div>
        </div>

        {(coding || goal || hours) && (
          <button
            type="button"
            onClick={reset}
            className="type-ui-strong inline-flex cursor-pointer items-center gap-[var(--space-8)] rounded-full border border-[var(--surface-border)] px-[var(--space-16)] py-[var(--space-8)] text-[#2A2823] transition-colors hover:bg-[#0B0B0C] hover:text-[#F3EFE6]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      <div className="mt-[var(--space-32)] grid grid-cols-1 gap-[var(--space-24)] lg:grid-cols-3">
        {/* Q1 */}
        <fieldset className="space-y-[var(--space-12)]">
          <legend className="type-label text-[#2A2823]">
            1. Comfort with code
          </legend>
          <div className="flex flex-col gap-[var(--space-8)] pt-[var(--space-4)]">
            {[
              { id: "none", label: "No coding experience" },
              { id: "basic", label: "Read basic Python / JS" },
              { id: "pro", label: "Write software regularly" },
            ].map((opt) => (
              <motion.button
                key={opt.id}
                type="button"
                whileTap={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: 0.96,
                        transition: {
                          type: "spring",
                          stiffness: 520,
                          damping: 22,
                        },
                      }
                }
                aria-pressed={coding === opt.id}
                onClick={() => setCoding(opt.id as CodingLevel)}
                className={`type-ui cursor-pointer rounded-[var(--radius-panel)] border px-[var(--space-16)] py-[var(--space-12)] text-left transition-colors ${
                  coding === opt.id
                    ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#F3EFE6]"
                    : "border-[var(--surface-border)] bg-[var(--surface-card-elevated)] text-[#2A2823] hover:border-[#0B0B0C]/45"
                }`}
              >
                {opt.label}
              </motion.button>
            ))}
          </div>
        </fieldset>

        {/* Q2 */}
        <fieldset className="space-y-[var(--space-12)]">
          <legend className="type-label text-[#2A2823]">
            2. What you want to build
          </legend>
          <div className="flex flex-col gap-[var(--space-8)] pt-[var(--space-4)]">
            {[
              {
                id: "productivity",
                label: "Prompt systems & no-code automation",
              },
              { id: "products", label: "APIs, RAG chatbots & AI products" },
              { id: "both", label: "Both workflow and product builds" },
            ].map((opt) => (
              <motion.button
                key={opt.id}
                type="button"
                whileTap={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: 0.96,
                        transition: {
                          type: "spring",
                          stiffness: 520,
                          damping: 22,
                        },
                      }
                }
                aria-pressed={goal === opt.id}
                onClick={() => setGoal(opt.id as GoalType)}
                className={`type-ui cursor-pointer rounded-[var(--radius-panel)] border px-[var(--space-16)] py-[var(--space-12)] text-left transition-colors ${
                  goal === opt.id
                    ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#F3EFE6]"
                    : "border-[var(--surface-border)] bg-[var(--surface-card-elevated)] text-[#2A2823] hover:border-[#0B0B0C]/45"
                }`}
              >
                {opt.label}
              </motion.button>
            ))}
          </div>
        </fieldset>

        {/* Q3 */}
        <fieldset className="space-y-[var(--space-12)]">
          <legend className="type-label text-[#2A2823]">
            3. Weekly study time
          </legend>
          <div className="flex flex-col gap-[var(--space-8)] pt-[var(--space-4)]">
            {[
              { id: "light", label: "3–4 hours / week" },
              { id: "deep", label: "6+ hours / week" },
            ].map((opt) => (
              <motion.button
                key={opt.id}
                type="button"
                whileTap={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: 0.96,
                        transition: {
                          type: "spring",
                          stiffness: 520,
                          damping: 22,
                        },
                      }
                }
                aria-pressed={hours === opt.id}
                onClick={() => setHours(opt.id as WeeklyHours)}
                className={`type-ui cursor-pointer rounded-[var(--radius-panel)] border px-[var(--space-16)] py-[var(--space-12)] text-left transition-colors ${
                  hours === opt.id
                    ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#F3EFE6]"
                    : "border-[var(--surface-border)] bg-[var(--surface-card-elevated)] text-[#2A2823] hover:border-[#0B0B0C]/45"
                }`}
              >
                {opt.label}
              </motion.button>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Output Box: 3D rotateY 90deg -> 0deg (500ms), ends completely flat */}
      {recommendation ? (
        <motion.div
          ref={resultRef}
          key={recommendation.courseId}
          initial={
            prefersReducedMotion
              ? undefined
              : { rotateY: 90, opacity: 0, transformPerspective: 1100 }
          }
          animate={{ rotateY: 0, opacity: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
          onAnimationComplete={() => {
            if (resultRef.current) {
              resultRef.current.style.transform = "";
            }
          }}
          aria-live="polite"
          className="theme-dark mt-[var(--space-32)] flex flex-col items-start justify-between gap-[var(--space-24)] rounded-[var(--radius-panel)] border border-[#0B0B0C] bg-[#0B0B0C] p-[var(--space-24)] text-[#F3EFE6] sm:flex-row sm:items-center md:p-[var(--space-32)]"
        >
          <div className="max-w-xl">
            <p className="type-label text-[#D4FF3F]">
              Recommended track
            </p>
            <h4 className="type-title-l mt-[var(--space-8)] text-[#F3EFE6]">
              {recommendation.title}
            </h4>
            <p className="type-body mt-[var(--space-8)] text-[#C9C5BA]">
              {recommendation.reason}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[var(--space-12)]">
            <MagneticButton
              onClick={() => {
                trackEvent("cta_click", {
                  location: "quiz_result",
                  courseId: recommendation.courseId,
                  label: ctaLabel,
                });
                onEnroll(recommendation.courseId, "quiz_result");
              }}
              wipeVariant="ink"
              className="type-ui-strong inline-flex shrink-0 items-center rounded-full bg-[#D4FF3F] px-[var(--space-24)] py-[var(--space-12)] text-[#0B0B0C]"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>

            <button
              type="button"
              onClick={() =>
                scrollTo(`#course-card-${recommendation.courseId}`)
              }
              className="type-ui inline-flex cursor-pointer items-center gap-[var(--space-8)] rounded-full border border-[#F3EFE6]/25 px-[var(--space-20)] py-[var(--space-12)] text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              <span>View highlighted card</span>
            </button>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="type-ui inline-flex items-center gap-[var(--space-8)] rounded-full border border-[#F3EFE6]/25 px-[var(--space-20)] py-[var(--space-12)] text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Ask me directly</span>
              </a>
            )}
          </div>
        </motion.div>
      ) : (
        <div className="mt-[var(--space-24)] flex flex-wrap items-center justify-between gap-[var(--space-12)]">
          <p className="type-meta text-[#4A463F]">
            Pick all three options to see your recommended starting course.
          </p>
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="type-ui inline-flex items-center gap-[var(--space-8)] text-[#2A2823] underline underline-offset-4 hover:opacity-75"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Ask me directly on WhatsApp</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}

const PATH_STEPS = ACADEMY_CONFIG.pathSteps.map((s) => s.label);

type PathStage = -1 | 0 | 1 | 2 | 3 | 4;

function progressToPathStage(p: number): PathStage {
  if (p >= 0.96) return 4;
  if (p >= 0.85) return 3;
  if (p >= 0.6) return 2;
  if (p >= 0.35) return 1;
  if (p >= 0.08) return 0;
  return -1;
}

export function CoursesSection({
  onEnroll,
  recommendedCourseId: externalRecommended,
  highlightedCourseId = null,
  onRecommendCourse,
}: CoursesSectionProps) {
  const pathCardRef = useRef<HTMLDivElement | null>(null);
  const horizontalLineRef = useRef<HTMLDivElement | null>(null);
  const verticalLineRef = useRef<HTMLDivElement | null>(null);
  const pathDissolveRef = useRef<number>(0);

  // Default stage = 4 (all reached) so reduced-motion & no-JS always show every node reached
  const [pathStage, setPathStage] = useState<PathStage>(4);
  const [previewStep, setPreviewStep] = useState<number | null>(null);
  const previewTimerRef = useRef<number | null>(null);
  const [internalRecommended, setInternalRecommended] =
    useState<CourseId | null>(null);

  const isStairsPathModel = ACADEMY_CONFIG.pathModel === "stairs";

  const handleStepPreviewEnter = useCallback((idx: number) => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    setPreviewStep(idx);
  }, []);

  const handleStepPreviewLeave = useCallback(() => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
    }
    previewTimerRef.current = window.setTimeout(() => {
      setPreviewStep(null);
      previewTimerRef.current = null;
    }, 600);
  }, []);

  useEffect(() => {
    return () => {
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
      }
    };
  }, []);

  const maxReachedStep = pathStage === 4 ? 3 : pathStage;
  const currentMarkerStep = pathStage <= 0 ? 0 : Math.min(3, pathStage);

  const recommendedCourseId =
    externalRecommended !== undefined
      ? externalRecommended
      : internalRecommended;

  const handleRecommend = useCallback(
    (id: CourseId | null) => {
      setInternalRecommended(id);
      onRecommendCourse?.(id);
    },
    [onRecommendCourse]
  );

  useEffect(() => {
    const container = pathCardRef.current;
    if (!container) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      pathDissolveRef.current = 0.5;
      return;
    }

    const applyProgress = (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      // Drive the small Path Orbit dissolve 0 (01 AI Essentials) -> 1 (02 AI Mastery)
      pathDissolveRef.current = clamped;

      if (horizontalLineRef.current) {
        horizontalLineRef.current.style.transform = `scaleX(${clamped.toFixed(
          4
        )})`;
      }
      if (verticalLineRef.current) {
        verticalLineRef.current.style.transform = `scaleY(${clamped.toFixed(
          4
        )})`;
      }
      const nextStage = progressToPathStage(clamped);
      setPathStage((prev) => (prev === nextStage ? prev : nextStage));
    };

    const st = ScrollTrigger.create({
      trigger: container,
      start: "top 82%",
      end: "bottom 36%",
      scrub: true,
      onUpdate: (self) => applyProgress(self.progress),
      onRefresh: (self) => applyProgress(self.progress),
    });

    applyProgress(st.progress);

    return () => st.kill();
  }, []);

  const [essentials, mastery] = ACADEMY_CONFIG.courses.items;

  return (
    <section
      id="courses"
      data-theme="light"
      className="theme-light youvo-section relative bg-[var(--surface-bg)]"
    >
      <div className="youvo-container">
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="type-label text-[var(--surface-label)]">
            {ACADEMY_CONFIG.courses.sectionLabel}
          </span>
        </div>

        <div className="mt-[var(--space-48)]">
          <TextReveal>
            <h2 className="type-display-l text-[#2A2823]">
              {ACADEMY_CONFIG.courses.headingLine1}{" "}
              <em className="italic">
                {ACADEMY_CONFIG.courses.headingLine2Italic}
              </em>
            </h2>
          </TextReveal>
          <p className="type-lead mt-[var(--space-20)] text-[#4A463F]">
            {ACADEMY_CONFIG.courses.subheading}
          </p>
        </div>

        <div className="mt-[var(--space-56)]">
          {/* "The path" Card with 220px Orbit on the right side tied to stepper progress */}
          <div
            ref={pathCardRef}
            className="mb-[var(--space-32)] rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card)]/95 p-[var(--space-24)] md:p-[40px]"
          >
            <div className="flex flex-col items-start justify-between gap-[var(--space-24)] md:flex-row md:items-center">
              <div className="max-w-2xl">
                <h3 className="type-title-l text-[#0B0B0C]">
                  {ACADEMY_CONFIG.courses.bridge.title}
                </h3>
                <p className="type-body mt-[var(--space-16)] text-[#2A2823]">
                  {ACADEMY_CONFIG.courses.bridge.description}
                </p>
              </div>

              {/* ~220px Theme-Aware Path Orbit / Stairs on card's right side */}
              <div
                className={
                  isStairsPathModel
                    ? "mx-auto h-[160px] w-[160px] shrink-0 md:mx-0 md:h-[220px] md:w-[220px]"
                    : "mx-auto h-[200px] w-[200px] shrink-0 sm:h-[220px] sm:w-[220px] md:mx-0"
                }
              >
                <OrbitViewSlot
                  id="path-orbit"
                  className="pointer-events-none h-full w-full"
                  baseCameraZ={6.1}
                  ariaLabel={
                    isStairsPathModel
                      ? "Staircase progression model from AI Essentials marble steps to AI Mastery wireframe steps."
                      : "Path progression Orbit transitioning from the marble Neural Core at AI Essentials to a luminous node network at AI Mastery."
                  }
                  fallbackSrc={
                    isStairsPathModel
                      ? "/images/path-stairs-fallback.png"
                      : "/images/orbit-fallback.png"
                  }
                  fallbackWidth={440}
                  fallbackHeight={440}
                  fallbackSizes={
                    isStairsPathModel
                      ? "(max-width: 767px) 160px, 220px"
                      : "220px"
                  }
                  fallbackClassName={
                    isStairsPathModel
                      ? "h-[160px] w-[160px] object-contain md:h-full md:w-full"
                      : "h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(11,11,12,0.16)]"
                  }
                >
                  {({ isOnScreen }) =>
                    isStairsPathModel ? (
                      <PathStairs
                        active={isOnScreen}
                        currentStep={currentMarkerStep}
                        maxReachedStep={maxReachedStep}
                        previewStep={previewStep}
                        cardElementRef={pathCardRef}
                      />
                    ) : (
                      <Orbit
                        dissolveRef={pathDissolveRef}
                        theme="light"
                        showSatellites={false}
                        showBackgroundParticles={false}
                        seamParticleCount={0}
                        autoRotateSpeed={0.05}
                        maxTiltDeg={0}
                        baseCameraZ={6.1}
                        aspectThreshold={1.0}
                        active={isOnScreen}
                      />
                    )
                  }
                </OrbitViewSlot>
              </div>
            </div>

            {/* Desktop Horizontal Stepper */}
            <div className="mt-[var(--space-32)] hidden md:block">
              <div className="type-label mb-[var(--space-16)] flex items-center justify-between text-[#0B0B0C]">
                <span>01 AI Essentials</span>
                <span>02 AI Mastery</span>
              </div>

              <div className="relative w-full">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[6.25px] right-0 left-0 h-[1.5px] bg-[#2A2823]/35"
                />
                <div
                  ref={horizontalLineRef}
                  aria-hidden="true"
                  style={{ transform: "scaleX(1)" }}
                  className="pointer-events-none absolute top-[6px] right-0 left-0 h-[2px] origin-left bg-[#0B0B0C]"
                />

                <ol className="relative z-10 grid w-full grid-cols-4 gap-4">
                  {PATH_STEPS.map((label, idx) => {
                    const isReached =
                      pathStage === 4 || (pathStage > idx && pathStage !== -1);
                    const isCurrent = pathStage === idx;

                    const nodeClass = isCurrent
                      ? "bg-[#D4FF3F] border-2 border-[#0B0B0C]"
                      : isReached
                      ? "bg-[#0B0B0C] border-2 border-[#0B0B0C]"
                      : "bg-[#F3EFE6] border-[1.5px] border-[#2A2823]";

                    const labelClass =
                      isReached || isCurrent
                        ? "type-ui-strong text-[#0B0B0C]"
                        : "type-ui text-[#2A2823]";

                    return (
                      <li
                        key={label}
                        className="flex flex-col items-center text-center"
                      >
                        <span
                          aria-hidden="true"
                          className={`h-[14px] w-[14px] rounded-full transition-colors duration-200 ${nodeClass}`}
                        />
                        <span
                          tabIndex={isStairsPathModel ? 0 : undefined}
                          onMouseEnter={
                            isStairsPathModel
                              ? () => handleStepPreviewEnter(idx)
                              : undefined
                          }
                          onMouseLeave={
                            isStairsPathModel
                              ? handleStepPreviewLeave
                              : undefined
                          }
                          onFocus={
                            isStairsPathModel
                              ? () => handleStepPreviewEnter(idx)
                              : undefined
                          }
                          onBlur={
                            isStairsPathModel
                              ? handleStepPreviewLeave
                              : undefined
                          }
                          className={`mt-[var(--space-12)] rounded-sm outline-none transition-colors duration-200 focus-visible:underline ${labelClass}`}
                        >
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            {/* Mobile Vertical Stepper */}
            <div className="mt-[var(--space-32)] md:hidden">
              <div className="type-label mb-[var(--space-16)] flex items-center justify-between text-[#0B0B0C]">
                <span>01 AI Essentials</span>
                <span>02 AI Mastery</span>
              </div>

              <div className="relative pl-[28px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[7px] bottom-[7px] left-[6.25px] w-[1.5px] bg-[#2A2823]/35"
                />
                <div
                  ref={verticalLineRef}
                  aria-hidden="true"
                  style={{ transform: "scaleY(1)" }}
                  className="pointer-events-none absolute top-[7px] bottom-[7px] left-[6px] w-[2px] origin-top bg-[#0B0B0C]"
                />

                <ol className="flex flex-col gap-[var(--space-20)]">
                  {PATH_STEPS.map((label, idx) => {
                    const isReached =
                      pathStage === 4 || (pathStage > idx && pathStage !== -1);
                    const isCurrent = pathStage === idx;

                    const nodeClass = isCurrent
                      ? "bg-[#D4FF3F] border-2 border-[#0B0B0C]"
                      : isReached
                      ? "bg-[#0B0B0C] border-2 border-[#0B0B0C]"
                      : "bg-[#F3EFE6] border-[1.5px] border-[#2A2823]";

                    const labelClass =
                      isReached || isCurrent
                        ? "type-ui-strong text-[#0B0B0C]"
                        : "type-ui text-[#2A2823]";

                    return (
                      <li
                        key={label}
                        className="relative flex min-h-[24px] items-center"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[28px] top-[5px] z-10 h-[14px] w-[14px] rounded-full transition-colors duration-200 ${nodeClass}`}
                        />
                        <span
                          tabIndex={isStairsPathModel ? 0 : undefined}
                          onMouseEnter={
                            isStairsPathModel
                              ? () => handleStepPreviewEnter(idx)
                              : undefined
                          }
                          onMouseLeave={
                            isStairsPathModel
                              ? handleStepPreviewLeave
                              : undefined
                          }
                          onFocus={
                            isStairsPathModel
                              ? () => handleStepPreviewEnter(idx)
                              : undefined
                          }
                          onBlur={
                            isStairsPathModel
                              ? handleStepPreviewLeave
                              : undefined
                          }
                          className={`rounded-sm outline-none transition-colors duration-200 focus-visible:underline ${labelClass}`}
                        >
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>

          {/* Two Equal-Height 3D Cards */}
          <div className="grid grid-cols-1 items-stretch gap-[var(--space-24)] lg:grid-cols-12">
            <div className="lg:col-span-6">
              <TiltCourseCard
                course={essentials}
                variant="light"
                index={0}
                isRecommended={recommendedCourseId === essentials.id}
                isHighlighted={highlightedCourseId === essentials.id}
                onEnroll={onEnroll}
              />
            </div>

            <div className="lg:col-span-6">
              <TiltCourseCard
                course={mastery}
                variant="dark"
                index={1}
                isRecommended={recommendedCourseId === mastery.id}
                isHighlighted={highlightedCourseId === mastery.id}
                onEnroll={onEnroll}
              />
            </div>
          </div>

          {/* Quiz */}
          <CourseSelectorWidget
            onEnroll={onEnroll}
            onRecommendCourse={handleRecommend}
          />
        </div>
      </div>
    </section>
  );
}
