"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check, Compass, RotateCcw, Sparkles } from "lucide-react";
import {
  ACADEMY_CONFIG,
  type CourseConfig,
  type CourseId,
} from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";
import { MagneticButton } from "@/components/ui/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

interface CoursesSectionProps {
  onEnroll: (courseId: CourseId) => void;
}

function TiltCourseCard({
  course,
  variant,
  onEnroll,
}: {
  course: CourseConfig;
  variant: "light" | "dark";
  onEnroll: (courseId: CourseId) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = cardRef.current;
    const sheen = sheenRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotY = (px - 0.5) * 8;
    const rotX = -(py - 0.5) * 8;

    card.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(
      2
    )}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(0)`;

    if (sheen) {
      const sheenColor =
        variant === "dark"
          ? "rgba(212, 255, 63, 0.14)"
          : "rgba(11, 11, 12, 0.06)";
      sheen.style.opacity = "1";
      sheen.style.background = `radial-gradient(480px circle at ${(
        px * 100
      ).toFixed(1)}% ${(py * 100).toFixed(
        1
      )}%, ${sheenColor}, transparent 70%)`;
    }
  };

  const handlePointerLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform =
        "perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)";
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0";
    }
  };

  const isDark = variant === "dark";

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-cursor="Explore"
      className={`relative overflow-hidden rounded-[2rem] border p-7 transition-transform duration-300 ease-out will-change-transform sm:p-9 ${
        isDark
          ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#F3EFE6]"
          : "border-[#0B0B0C]/15 bg-[#FAF7F0] text-[#0B0B0C]"
      }`}
    >
      {/* Dynamic pointer light reflection */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />

      <div className="relative z-10 flex h-full flex-col justify-between gap-8">
        <div>
          {/* Top Metadata Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/12 pb-5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs tracking-[0.2em] opacity-65">
                COURSE {course.number}
              </span>
              <span
                className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold tracking-wider ${
                  isDark
                    ? "bg-[#D4FF3F] text-[#0B0B0C]"
                    : "bg-[#0B0B0C] text-[#F3EFE6]"
                }`}
              >
                {course.badge}
              </span>
            </div>
            <span className="font-mono text-[11px] opacity-70">
              {course.accentNote}
            </span>
          </div>

          {/* Title & Subtitle */}
          <div className="mt-6">
            <h3 className="font-serif text-4xl leading-none tracking-tight sm:text-5xl">
              {course.title}
            </h3>
            <p
              className={`mt-3 text-base leading-relaxed ${
                isDark ? "text-[#A8A298]" : "text-[#57534C]"
              }`}
            >
              {course.subtitle}
            </p>
          </div>

          {/* Audience & Prerequisite */}
          <div className="mt-5 space-y-2.5">
            <p className="text-sm font-medium">{course.audience}</p>
            {course.prerequisite && (
              <p
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-[11px] ${
                  isDark
                    ? "border-[#D4FF3F]/35 bg-[#141418] text-[#D4FF3F]"
                    : "border-[#0B0B0C]/15 bg-[#ECE6DA] text-[#0B0B0C]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{course.prerequisite}</span>
              </p>
            )}
          </div>

          {/* Duration & Format Grid */}
          <dl className="mt-6 grid grid-cols-1 gap-3 border-y border-current/12 py-4 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[10px] tracking-[0.18em] uppercase opacity-65">
                Duration
              </dt>
              <dd className="mt-1 text-sm font-medium">{course.duration}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] tracking-[0.18em] uppercase opacity-65">
                Format
              </dt>
              <dd className="mt-1 text-sm font-medium">{course.format}</dd>
            </div>
          </dl>

          {/* Outcomes */}
          <div className="mt-6">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase opacity-65">
              What you leave with
            </p>
            <ul className="mt-3 space-y-2.5">
              {course.outcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="flex items-start gap-2.5 text-sm leading-snug"
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                      isDark
                        ? "bg-[#D4FF3F] text-[#0B0B0C]"
                        : "bg-[#0B0B0C] text-[#F3EFE6]"
                    }`}
                  >
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <span className={isDark ? "text-[#F3EFE6]/90" : "text-[#0B0B0C]/90"}>
                    {outcome}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Price & Enroll Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-current/12 pt-6">
          <div>
            <span className="block font-mono text-[10px] tracking-[0.18em] uppercase opacity-65">
              Tuition • {course.scheduleNote}
            </span>
            <span className="mt-1 block font-serif text-2xl tracking-tight sm:text-3xl">
              {course.priceDisplay}
            </span>
          </div>

          <MagneticButton
            onClick={() => onEnroll(course.id)}
            cursorLabel="Enroll"
            className={`inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold tracking-wide transition-colors ${
              isDark
                ? "bg-[#D4FF3F] text-[#0B0B0C] hover:bg-[#e1ff72]"
                : "bg-[#0B0B0C] text-[#F3EFE6] hover:bg-[#D4FF3F] hover:text-[#0B0B0C]"
            }`}
          >
            <span>{course.ctaLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </MagneticButton>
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
  onEnroll: (courseId: CourseId) => void;
}) {
  const [coding, setCoding] = useState<CodingLevel | null>(null);
  const [goal, setGoal] = useState<GoalType | null>(null);
  const [hours, setHours] = useState<WeeklyHours | null>(null);

  const recommendation = useMemo(() => {
    if (!coding || !goal || !hours) return null;

    if (coding === "none" && goal !== "products") {
      return {
        courseId: "essentials" as CourseId,
        badge: "RECOMMENDED FOR YOU • COURSE 01",
        title: "Start with AI Essentials",
        reason:
          "You want immediate leverage without coding overhead. Essentials builds solid LLM intuition, prompt systems, and no-code automations before any programming.",
      };
    }

    if (coding === "none" && goal === "products") {
      return {
        courseId: "essentials" as CourseId,
        badge: "TWO-STEP PATH • START WITH COURSE 01",
        title: "Begin with AI Essentials, then bridge to AI Mastery",
        reason:
          "Since you have no coding background yet, starting with Essentials prevents syntax friction. Once you master prompts and workflows, you will be ready for Mastery.",
      };
    }

    if (coding === "basic" && goal === "productivity" && hours === "light") {
      return {
        courseId: "essentials" as CourseId,
        badge: "BEST FIT FOR YOUR SCHEDULE • COURSE 01",
        title: "AI Essentials",
        reason:
          "With 3–4 hours per week and a focus on personal productivity and automation, Essentials gives you the highest return immediately.",
      };
    }

    return {
      courseId: "mastery" as CourseId,
      badge: "RECOMMENDED FOR YOU • COURSE 02",
      title: "Go directly into AI Mastery",
      reason:
        "You already read or write code and want to build production systems. Mastery takes you straight through Python orchestration, RAG, agents, evals, and deployment.",
    };
  }, [coding, goal, hours]);

  const reset = () => {
    setCoding(null);
    setGoal(null);
    setHours(null);
  };

  return (
    <div className="mt-20 rounded-[2rem] border border-[var(--surface-border)] bg-[var(--surface-card)] p-6 sm:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--surface-border)] pb-6">
        <div className="flex items-start gap-3.5">
          <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B0B0C] text-[#D4FF3F]">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-serif text-3xl tracking-tight text-[var(--surface-fg)]">
              {ACADEMY_CONFIG.courses.selector.title}
            </h3>
            <p className="mt-1 text-sm text-[var(--surface-muted)]">
              {ACADEMY_CONFIG.courses.selector.subtitle}
            </p>
          </div>
        </div>

        {(coding || goal || hours) && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--surface-border)] px-3.5 py-1.5 font-mono text-[11px] text-[var(--surface-fg)] transition-colors hover:bg-[#0B0B0C] hover:text-[#F3EFE6]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Q1 */}
        <fieldset className="space-y-2.5">
          <legend className="font-mono text-[11px] tracking-[0.16em] text-[var(--surface-muted)] uppercase">
            01. Comfort with code
          </legend>
          <div className="flex flex-col gap-2 pt-1">
            {[
              { id: "none", label: "No coding experience" },
              { id: "basic", label: "Read basic scripts / APIs" },
              { id: "pro", label: "Build software regularly" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={coding === opt.id}
                onClick={() => setCoding(opt.id as CodingLevel)}
                className={`rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                  coding === opt.id
                    ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#F3EFE6]"
                    : "border-[var(--surface-border)] bg-[var(--surface-card-elevated)] text-[var(--surface-fg)] hover:border-[#0B0B0C]/40"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Q2 */}
        <fieldset className="space-y-2.5">
          <legend className="font-mono text-[11px] tracking-[0.16em] text-[var(--surface-muted)] uppercase">
            02. Primary outcome
          </legend>
          <div className="flex flex-col gap-2 pt-1">
            {[
              { id: "productivity", label: "Master AI & no-code automation" },
              { id: "products", label: "Build & ship AI products / agents" },
              { id: "both", label: "Both — workflow & engineering" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={goal === opt.id}
                onClick={() => setGoal(opt.id as GoalType)}
                className={`rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                  goal === opt.id
                    ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#F3EFE6]"
                    : "border-[var(--surface-border)] bg-[var(--surface-card-elevated)] text-[var(--surface-fg)] hover:border-[#0B0B0C]/40"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Q3 */}
        <fieldset className="space-y-2.5">
          <legend className="font-mono text-[11px] tracking-[0.16em] text-[var(--surface-muted)] uppercase">
            03. Weekly study time
          </legend>
          <div className="flex flex-col gap-2 pt-1">
            {[
              { id: "light", label: "3–4 hours / week" },
              { id: "deep", label: "6+ hours / week (deep labs)" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={hours === opt.id}
                onClick={() => setHours(opt.id as WeeklyHours)}
                className={`rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                  hours === opt.id
                    ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#F3EFE6]"
                    : "border-[var(--surface-border)] bg-[var(--surface-card-elevated)] text-[var(--surface-fg)] hover:border-[#0B0B0C]/40"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Output Box */}
      {recommendation ? (
        <div
          aria-live="polite"
          className="mt-8 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#0B0B0C] bg-[#0B0B0C] p-6 text-[#F3EFE6] sm:flex-row sm:items-center"
        >
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-[#D4FF3F] px-3 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#0B0B0C]">
              {recommendation.badge}
            </span>
            <h4 className="mt-3 font-serif text-3xl tracking-tight">
              {recommendation.title}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#A8A298]">
              {recommendation.reason}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onEnroll(recommendation.courseId)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#D4FF3F] px-6 py-3 text-sm font-semibold text-[#0B0B0C] transition-transform hover:scale-[1.03]"
          >
            <span>
              {recommendation.courseId === "essentials"
                ? "Enroll in Essentials"
                : "Enroll in Mastery"}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <p className="mt-6 font-mono text-xs text-[var(--surface-muted)]">
          Select all three options above to see your recommended starting course.
        </p>
      )}
    </div>
  );
}

export function CoursesSection({ onEnroll }: CoursesSectionProps) {
  const pinSectionRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const dotEndRef = useRef<SVGCircleElement | null>(null);
  const stepChipsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = pinSectionRef.current;
    const pathEl = pathRef.current;
    if (!container || !pathEl) return;

    const length = pathEl.getTotalLength();
    pathEl.style.strokeDasharray = `${length}`;
    pathEl.style.strokeDashoffset = `${length}`;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      pathEl.style.strokeDashoffset = "0";
      return;
    }

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top 22%",
          end: "+=48%",
          scrub: 0.7,
          pin: true,
          pinSpacing: true,
        },
      });

      tl.to(pathEl, {
        strokeDashoffset: 0,
        ease: "none",
        duration: 1,
      });

      if (dotEndRef.current) {
        tl.fromTo(
          dotEndRef.current,
          { scale: 0.4, opacity: 0.25 },
          { scale: 1, opacity: 1, duration: 0.25 },
          0.78
        );
      }

      if (stepChipsRef.current) {
        const chips = stepChipsRef.current.querySelectorAll("span[data-step]");
        tl.to(
          chips,
          {
            opacity: 1,
            backgroundColor: "#0B0B0C",
            color: "#D4FF3F",
            borderColor: "#0B0B0C",
            stagger: 0.16,
            duration: 0.25,
          },
          0.1
        );
      }
    });

    mm.add("(max-width: 1023px)", () => {
      gsap.to(pathEl, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top 85%",
          end: "top 35%",
          scrub: 0.6,
        },
      });
    });

    return () => mm.revert();
  }, []);

  const [essentials, mastery] = ACADEMY_CONFIG.courses.items;

  return (
    <section id="courses" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex items-center justify-between border-b border-[var(--surface-border)] pb-4">
          <span className="font-mono text-xs tracking-[0.2em] text-[var(--surface-muted)]">
            {ACADEMY_CONFIG.courses.sectionLabel}
          </span>
          <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--surface-muted)]">
            ESSENTIALS → MASTERY
          </span>
        </div>

        {/* Section Heading */}
        <div className="mb-14 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <TextReveal>
              <h2 className="font-serif text-[clamp(2.6rem,5.5vw,4.75rem)] leading-[0.96] tracking-[-0.03em] text-[var(--surface-fg)]">
                {ACADEMY_CONFIG.courses.headingLine1}{" "}
                <em className="italic">
                  {ACADEMY_CONFIG.courses.headingLine2Italic}
                </em>
              </h2>
            </TextReveal>
          </div>
          <p className="text-base leading-relaxed text-[var(--surface-muted)] lg:col-span-5">
            {ACADEMY_CONFIG.courses.subheading}
          </p>
        </div>

        {/* Compact Pinned Progression Bridge: Connects Course 01 to Course 02 along a drawn path without clipping tall cards */}
        <div
          ref={pinSectionRef}
          className="mb-12 rounded-[2rem] border border-[var(--surface-border)] bg-[var(--surface-card)] p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="max-w-lg">
              <span className="font-mono text-[10px] tracking-[0.2em] text-[var(--surface-muted)]">
                {ACADEMY_CONFIG.courses.bridge.label}
              </span>
              <h3 className="mt-1 font-serif text-2xl tracking-tight text-[var(--surface-fg)] sm:text-3xl">
                {ACADEMY_CONFIG.courses.bridge.title}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--surface-muted)]">
                {ACADEMY_CONFIG.courses.bridge.description}
              </p>
            </div>

            <div
              ref={stepChipsRef}
              className="flex flex-wrap items-center gap-2 font-mono text-[11px]"
            >
              {["01 Intuition", "Prompt Systems", "APIs & RAG", "02 Production"].map(
                (label) => (
                  <span
                    key={label}
                    data-step
                    className="rounded-full border border-[var(--surface-border)] bg-[var(--surface-card-elevated)] px-3.5 py-1.5 text-[var(--surface-fg)] opacity-60 transition-colors"
                  >
                    {label}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="mt-6 w-full">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] font-medium text-[var(--surface-fg)]">
              <span>01 — AI ESSENTIALS [BASIC]</span>
              <span>02 — AI MASTERY [ADVANCED]</span>
            </div>
            <svg
              viewBox="0 0 1000 54"
              className="h-11 w-full overflow-visible"
              aria-hidden="true"
            >
              {/* Faint guide track */}
              <path
                d="M 14 27 C 250 27, 340 8, 500 27 C 660 46, 750 27, 986 27"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="1.5"
                strokeDasharray="4 6"
                className="text-[var(--surface-fg)]"
              />
              {/* Start node */}
              <circle cx="14" cy="27" r="6" fill="#0B0B0C" />
              {/* Scrubbed drawn path */}
              <path
                ref={pathRef}
                d="M 14 27 C 250 27, 340 8, 500 27 C 660 46, 750 27, 986 27"
                fill="none"
                stroke="#0B0B0C"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Destination node */}
              <circle
                ref={dotEndRef}
                cx="986"
                cy="27"
                r="7"
                fill="#D4FF3F"
                stroke="#0B0B0C"
                strokeWidth="2.5"
              />
            </svg>
          </div>
        </div>

        {/* Two Large Asymmetric Course Cards */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <TiltCourseCard
              course={essentials}
              variant="light"
              onEnroll={onEnroll}
            />
          </div>

          <div className="lg:col-span-6 lg:mt-14">
            <TiltCourseCard
              course={mastery}
              variant="dark"
              onEnroll={onEnroll}
            />
          </div>
        </div>

        {/* Mini-Selector */}
        <CourseSelectorWidget onEnroll={onEnroll} />
      </div>
    </section>
  );
}
