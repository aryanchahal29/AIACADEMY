"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Compass,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
import {
  ACADEMY_CONFIG,
  type CourseConfig,
  type CourseId,
} from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { trackEvent } from "@/lib/analytics";

gsap.registerPlugin(ScrollTrigger);

interface CoursesSectionProps {
  onEnroll: (courseId: CourseId, source?: string) => void;
}

function TiltCourseCard({
  course,
  variant,
  onEnroll,
}: {
  course: CourseConfig;
  variant: "light" | "dark";
  onEnroll: (courseId: CourseId, source?: string) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const targetRotRef = useRef({ x: 0, y: 0, hovering: false });
  const currentRotRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from(el, {
        y: 24,
        rotateX: 6,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!fine || reduced) return;

    let rafId = 0;
    const tick = () => {
      const target = targetRotRef.current;
      const cur = currentRotRef.current;
      cur.x += (target.x - cur.x) * 0.14;
      cur.y += (target.y - cur.y) * 0.14;

      if (target.hovering || Math.abs(cur.x) > 0.02 || Math.abs(cur.y) > 0.02) {
        const liftY = target.hovering ? -4 : 0;
        card.style.transform = `perspective(1200px) translate3d(0, ${liftY}px, 0) rotateX(${cur.x.toFixed(
          2
        )}deg) rotateY(${cur.y.toFixed(2)}deg)`;
      } else {
        card.style.transform = "";
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = cardRef.current;
    const sheen = sheenRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    targetRotRef.current = {
      y: (px - 0.5) * 12,
      x: -(py - 0.5) * 12,
      hovering: true,
    };

    if (sheen) {
      const sheenColor =
        variant === "dark"
          ? "rgba(212, 255, 63, 0.12)"
          : "rgba(11, 11, 12, 0.05)";
      sheen.style.opacity = "1";
      sheen.style.background = `radial-gradient(520px circle at ${(
        px * 100
      ).toFixed(1)}% ${(py * 100).toFixed(
        1
      )}%, ${sheenColor}, transparent 68%)`;
    }
  };

  const handlePointerLeave = () => {
    targetRotRef.current = { x: 0, y: 0, hovering: false };
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0";
    }
  };

  const isDark = variant === "dark";
  const ctaLabel = ACADEMY_CONFIG.cohort.isOpen
    ? course.ctaLabel
    : ACADEMY_CONFIG.nav.waitlistLabel;

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ transformStyle: "preserve-3d" }}
      className={`${
        isDark ? "theme-dark" : "theme-light"
      } relative flex h-full flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border p-[var(--space-24)] transition-shadow duration-200 md:p-[40px] ${
        isDark
          ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#F3EFE6] hover:shadow-[0_22px_48px_rgba(0,0,0,0.45)]"
          : "border-[#0B0B0C]/16 bg-[#FAF7F0] text-[#2A2823] hover:shadow-[0_20px_44px_rgba(11,11,12,0.08)]"
      }`}
    >
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />

      <div
        style={{ transformStyle: "preserve-3d" }}
        className="relative z-10 flex h-full flex-col justify-between"
      >
        <div>
          {/* Label row (13px mono, single label) */}
          <div
            style={{ transform: "translateZ(18px)" }}
            className="flex flex-wrap items-center justify-between gap-[var(--space-12)] border-b border-current/14 pb-[var(--space-16)]"
          >
            <span
              className={`youvo-mono ${
                isDark ? "text-[#B5B1A6]" : "text-[#5B574E]"
              }`}
            >
              {course.number} {course.badge}
            </span>
            <span
              className={`text-[15px] font-medium ${
                isDark ? "text-[#C9C5BA]" : "text-[#4A463F]"
              }`}
            >
              {course.duration} · {course.format}
            </span>
          </div>

          {/* Label -> Title 24px */}
          <div
            style={{ transform: "translateZ(28px)" }}
            className="mt-[var(--space-24)]"
          >
            <h3
              className={`youvo-h3-serif ${
                isDark ? "text-[#F3EFE6]" : "text-[#0B0B0C]"
              }`}
            >
              {course.title}
            </h3>
          </div>

          {/* Title -> Text 16px (card body 17px) */}
          <p
            style={{ transform: "translateZ(16px)" }}
            className={`mt-[var(--space-16)] text-[17px] leading-[1.6] ${
              isDark ? "text-[#C9C5BA]" : "text-[#4A463F]"
            }`}
          >
            {course.tagline}
          </p>

          {/* Text -> Meta 32px */}
          <div
            style={{ transform: "translateZ(14px)" }}
            className="mt-[var(--space-32)] space-y-[var(--space-16)] border-y border-current/14 py-[var(--space-24)]"
          >
            <p className="text-[17px] leading-[1.6]">{course.audience}</p>
            {course.notForYouNote && (
              <p
                className={`text-[15px] font-medium ${
                  isDark ? "text-[#C9C5BA]" : "text-[#4A463F]"
                }`}
              >
                {course.notForYouNote}
              </p>
            )}
            {course.prerequisite && (
              <p className="rounded-[var(--radius-panel)] border border-[#D4FF3F]/30 bg-[#141418] px-[var(--space-16)] py-[var(--space-12)] text-[15px] text-[#D4FF3F]">
                Prerequisite: {course.prerequisite}
              </p>
            )}

            <ul className="space-y-[var(--space-12)] pt-[var(--space-8)]">
              {course.outcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="flex items-start gap-[var(--space-12)] text-[17px] leading-[1.55]"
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

        {/* Meta -> CTA 32px */}
        <div
          style={{ transform: "translateZ(24px)" }}
          className="mt-[var(--space-32)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-[var(--space-16)]">
            <div>
              <span
                className={`font-serif text-[32px] leading-none tracking-[-0.015em] ${
                  isDark ? "text-[#F3EFE6]" : "text-[#0B0B0C]"
                }`}
              >
                {course.priceDisplay}
              </span>
              <p
                className={`mt-[var(--space-8)] text-[15px] font-medium ${
                  isDark ? "text-[#D4FF3F]" : "text-[#2A2823]"
                }`}
              >
                {course.nextStartDate}
              </p>
            </div>

            <div style={{ transform: "translateZ(32px)" }}>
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
                className={`inline-flex items-center rounded-full px-[var(--space-24)] py-[var(--space-16)] text-[15px] font-semibold transition-colors ${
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

          <div
            className={`mt-[var(--space-16)] space-y-[var(--space-4)] text-[15px] ${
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
}: {
  onEnroll: (courseId: CourseId, source?: string) => void;
}) {
  const [coding, setCoding] = useState<CodingLevel | null>(null);
  const [goal, setGoal] = useState<GoalType | null>(null);
  const [hours, setHours] = useState<WeeklyHours | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const recommendation = useMemo(() => {
    if (!coding || !goal || !hours) return null;

    if (coding === "none" && goal !== "products") {
      return {
        courseId: "essentials" as CourseId,
        title: "AI Essentials",
        reason:
          "You want better, faster results and no-code automation without learning programming syntax first.",
      };
    }

    if (coding === "none" && goal === "products") {
      return {
        courseId: "essentials" as CourseId,
        title: "Start with AI Essentials, then move into AI Mastery",
        reason:
          "Essentials builds the mental model and prompt structure first so Python and APIs click faster later.",
      };
    }

    if (coding === "basic" && goal === "productivity" && hours === "light") {
      return {
        courseId: "essentials" as CourseId,
        title: "AI Essentials",
        reason:
          "With 3–4 hours a week focused on personal work and automation, Essentials pays off immediately.",
      };
    }

    return {
      courseId: "mastery" as CourseId,
      title: "AI Mastery",
      reason:
        "You already read code and want to build RAG chatbots, guarded agents, evaluations, and shipped AI products.",
    };
  }, [coding, goal, hours]);

  useEffect(() => {
    if (recommendation) {
      trackEvent("quiz_complete", {
        recommendedCourse: recommendation.courseId,
        coding: coding ?? "",
        goal: goal ?? "",
        hours: hours ?? "",
      });
    }
  }, [recommendation, coding, goal, hours]);

  const reset = () => {
    setCoding(null);
    setGoal(null);
    setHours(null);
  };

  const ctaLabel = ACADEMY_CONFIG.cohort.isOpen
    ? "Enroll"
    : ACADEMY_CONFIG.nav.waitlistLabel;

  return (
    <div className="mt-[var(--space-56)] rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card)]/95 p-[var(--space-24)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(11,11,12,0.06)] md:p-[40px]">
      <div className="flex flex-wrap items-start justify-between gap-[var(--space-16)] border-b border-[var(--surface-border)] pb-[var(--space-24)]">
        <div className="flex items-start gap-[var(--space-16)]">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B0B0C] text-[#D4FF3F]">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="youvo-h3-sans text-[#2A2823]">
              {ACADEMY_CONFIG.courses.selector.title}
            </h3>
            <p className="mt-[var(--space-8)] text-[17px] text-[#4A463F]">
              {ACADEMY_CONFIG.courses.selector.subtitle}
            </p>
          </div>
        </div>

        {(coding || goal || hours) && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex cursor-pointer items-center gap-[var(--space-8)] rounded-full border border-[var(--surface-border)] px-[var(--space-16)] py-[var(--space-8)] text-[15px] font-medium text-[#2A2823] transition-colors hover:bg-[#0B0B0C] hover:text-[#F3EFE6]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      <div className="mt-[var(--space-32)] grid grid-cols-1 gap-[var(--space-24)] lg:grid-cols-3">
        {/* Q1 */}
        <fieldset className="space-y-[var(--space-12)]">
          <legend className="text-[15px] font-semibold text-[#2A2823]">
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
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                aria-pressed={coding === opt.id}
                onClick={() => setCoding(opt.id as CodingLevel)}
                className={`cursor-pointer rounded-[var(--radius-panel)] border px-[var(--space-16)] py-[var(--space-12)] text-left text-[15px] font-medium transition-colors ${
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
          <legend className="text-[15px] font-semibold text-[#2A2823]">
            2. What you want to build
          </legend>
          <div className="flex flex-col gap-[var(--space-8)] pt-[var(--space-4)]">
            {[
              { id: "productivity", label: "Prompt systems & no-code automation" },
              { id: "products", label: "APIs, RAG chatbots & AI products" },
              { id: "both", label: "Both workflow and product builds" },
            ].map((opt) => (
              <motion.button
                key={opt.id}
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                aria-pressed={goal === opt.id}
                onClick={() => setGoal(opt.id as GoalType)}
                className={`cursor-pointer rounded-[var(--radius-panel)] border px-[var(--space-16)] py-[var(--space-12)] text-left text-[15px] font-medium transition-colors ${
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
          <legend className="text-[15px] font-semibold text-[#2A2823]">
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
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                aria-pressed={hours === opt.id}
                onClick={() => setHours(opt.id as WeeklyHours)}
                className={`cursor-pointer rounded-[var(--radius-panel)] border px-[var(--space-16)] py-[var(--space-12)] text-left text-[15px] font-medium transition-colors ${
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

      {/* Output Box with 3D rotateY Flip */}
      {recommendation ? (
        <motion.div
          key={recommendation.courseId}
          initial={
            prefersReducedMotion
              ? undefined
              : { rotateY: -72, transformPerspective: 1100 }
          }
          animate={{ rotateY: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
          aria-live="polite"
          className="theme-dark mt-[var(--space-32)] flex flex-col items-start justify-between gap-[var(--space-24)] rounded-[var(--radius-panel)] border border-[#0B0B0C] bg-[#0B0B0C] p-[var(--space-24)] text-[#F3EFE6] sm:flex-row sm:items-center md:p-[var(--space-32)]"
        >
          <div className="max-w-xl">
            <p className="youvo-mono text-[#D4FF3F] uppercase">
              Recommended track
            </p>
            <h4 className="mt-[var(--space-8)] font-serif text-[32px] leading-tight tracking-[-0.015em] text-[#F3EFE6]">
              {recommendation.title}
            </h4>
            <p className="mt-[var(--space-8)] text-[17px] leading-[1.6] text-[#C9C5BA]">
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
              className="inline-flex shrink-0 items-center rounded-full bg-[#D4FF3F] px-[var(--space-24)] py-[var(--space-12)] text-[15px] font-semibold text-[#0B0B0C]"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>

            <a
              href={ACADEMY_CONFIG.brand.whatsappUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-[var(--space-8)] rounded-full border border-[#F3EFE6]/25 px-[var(--space-24)] py-[var(--space-12)] text-[15px] font-medium text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Ask me directly</span>
            </a>
          </div>
        </motion.div>
      ) : (
        <div className="mt-[var(--space-24)] flex flex-wrap items-center justify-between gap-[var(--space-12)]">
          <p className="text-[15px] text-[#4A463F]">
            Pick all three options to see your recommended starting course.
          </p>
          <a
            href={ACADEMY_CONFIG.brand.whatsappUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-[var(--space-8)] text-[15px] font-medium text-[#2A2823] underline underline-offset-4 hover:opacity-75"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Ask me directly on WhatsApp</span>
          </a>
        </div>
      )}
    </div>
  );
}

const PATH_STEPS = [
  "Mental models",
  "No-code workflows",
  "APIs and RAG",
  "Shipped apps",
] as const;

type PathStage = -1 | 0 | 1 | 2 | 3 | 4;

function progressToPathStage(p: number): PathStage {
  if (p >= 0.96) return 4;
  if (p >= 0.85) return 3;
  if (p >= 0.6) return 2;
  if (p >= 0.35) return 1;
  if (p >= 0.08) return 0;
  return -1;
}

export function CoursesSection({ onEnroll }: CoursesSectionProps) {
  const pathCardRef = useRef<HTMLDivElement | null>(null);
  const horizontalLineRef = useRef<HTMLDivElement | null>(null);
  const verticalLineRef = useRef<HTMLDivElement | null>(null);
  // Default stage = 4 (all reached) so reduced-motion & no-JS always show every node reached
  const [pathStage, setPathStage] = useState<PathStage>(4);

  useEffect(() => {
    const container = pathCardRef.current;
    if (!container) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const applyProgress = (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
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
    });

    applyProgress(st.progress);

    return () => st.kill();
  }, []);

  const [essentials, mastery] = ACADEMY_CONFIG.courses.items;

  return (
    <section
      id="courses"
      className="theme-light youvo-section relative"
    >
      <div className="youvo-container">
        {/* Identical Header Rhythm: hairline -> 48px -> headline -> 20px -> sub -> 56px -> content */}
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="youvo-mono text-[var(--surface-label)]">
            {ACADEMY_CONFIG.courses.sectionLabel}
          </span>
        </div>

        <div className="mt-[var(--space-48)]">
          <TextReveal>
            <h2 className="youvo-h2 text-[#2A2823]">
              {ACADEMY_CONFIG.courses.headingLine1}{" "}
              <em className="italic">
                {ACADEMY_CONFIG.courses.headingLine2Italic}
              </em>
            </h2>
          </TextReveal>
          <p className="youvo-prose mt-[var(--space-20)] text-[18px] leading-[1.6] text-[#4A463F]">
            {ACADEMY_CONFIG.courses.subheading}
          </p>
        </div>

        {/* 56px below subtext -> Content */}
        <div className="mt-[var(--space-56)]">
          {/* "The path" Card: Full-width Scroll Stepper */}
          <div
            ref={pathCardRef}
            className="mb-[var(--space-32)] rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card)]/95 p-[var(--space-24)] md:p-[40px]"
          >
            <div className="max-w-2xl">
              <h3 className="youvo-h3-sans text-[#0B0B0C]">
                {ACADEMY_CONFIG.courses.bridge.title}
              </h3>
              <p className="mt-[var(--space-16)] text-[17px] leading-[1.6] text-[#2A2823]">
                {ACADEMY_CONFIG.courses.bridge.description}
              </p>
            </div>

            {/* Desktop Horizontal Stepper */}
            <div className="mt-[var(--space-32)] hidden md:block">
              <div className="mb-[var(--space-16)] flex items-center justify-between text-[15px] font-semibold text-[#0B0B0C]">
                <span>01 AI Essentials</span>
                <span>02 AI Mastery</span>
              </div>

              <div className="relative w-full">
                {/* Base line: 1.5px #2A2823 at 35% spanning full inner width */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[6.25px] right-0 left-0 h-[1.5px] bg-[#2A2823]/35"
                />
                {/* Active Ink line: 2px #0B0B0C scaleX tied to scroll progress */}
                <div
                  ref={horizontalLineRef}
                  aria-hidden="true"
                  style={{ transform: "scaleX(1)" }}
                  className="pointer-events-none absolute top-[6px] right-0 left-0 h-[2px] origin-left bg-[#0B0B0C]"
                />

                <ol className="relative z-10 grid w-full grid-cols-4 gap-4">
                  {PATH_STEPS.map((label, idx) => {
                    const isReached = pathStage === 4 || (pathStage > idx && pathStage !== -1);
                    const isCurrent = pathStage === idx;

                    const nodeClass = isCurrent
                      ? "bg-[#D4FF3F] border-2 border-[#0B0B0C]"
                      : isReached
                      ? "bg-[#0B0B0C] border-2 border-[#0B0B0C]"
                      : "bg-[#F3EFE6] border-[1.5px] border-[#2A2823]";

                    const labelClass =
                      isReached || isCurrent
                        ? "font-semibold text-[#0B0B0C]"
                        : "font-medium text-[#2A2823]";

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
                          className={`mt-[var(--space-12)] font-sans text-[16px] leading-[1.35] transition-colors duration-200 ${labelClass}`}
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
              <div className="mb-[var(--space-16)] flex items-center justify-between text-[15px] font-semibold text-[#0B0B0C]">
                <span>01 AI Essentials</span>
                <span>02 AI Mastery</span>
              </div>

              <div className="relative pl-[28px]">
                {/* Vertical track line */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[7px] bottom-[7px] left-[6.25px] w-[1.5px] bg-[#2A2823]/35"
                />
                {/* Vertical Ink active line */}
                <div
                  ref={verticalLineRef}
                  aria-hidden="true"
                  style={{ transform: "scaleY(1)" }}
                  className="pointer-events-none absolute top-[7px] bottom-[7px] left-[6px] w-[2px] origin-top bg-[#0B0B0C]"
                />

                <ol className="flex flex-col gap-[var(--space-20)]">
                  {PATH_STEPS.map((label, idx) => {
                    const isReached = pathStage === 4 || (pathStage > idx && pathStage !== -1);
                    const isCurrent = pathStage === idx;

                    const nodeClass = isCurrent
                      ? "bg-[#D4FF3F] border-2 border-[#0B0B0C]"
                      : isReached
                      ? "bg-[#0B0B0C] border-2 border-[#0B0B0C]"
                      : "bg-[#F3EFE6] border-[1.5px] border-[#2A2823]";

                    const labelClass =
                      isReached || isCurrent
                        ? "font-semibold text-[#0B0B0C]"
                        : "font-medium text-[#2A2823]";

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
                          className={`font-sans text-[16px] leading-[1.4] transition-colors duration-200 ${labelClass}`}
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
                onEnroll={onEnroll}
              />
            </div>

            <div className="lg:col-span-6">
              <TiltCourseCard
                course={mastery}
                variant="dark"
                onEnroll={onEnroll}
              />
            </div>
          </div>

          {/* Quiz */}
          <CourseSelectorWidget onEnroll={onEnroll} />
        </div>
      </div>
    </section>
  );
}
