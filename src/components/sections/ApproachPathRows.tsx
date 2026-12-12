"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export interface ApproachPathRow {
  id: string;
  number: string;
  courseId: CourseId;
  courseBadge: string;
  courseName: string;
  title: string;
  description: string;
  note: string | null;
}

export const APPROACH_PATH_ROWS_CONFIG = {
  label: "Where to start",
  ctaLabel: "See the course",
  quizPrompt: "Not sure which one?",
  quizLinkLabel: "Take the 3-question quiz",
  whatsappLinkLabel: "Ask me on WhatsApp",
  rows: [
    {
      id: "path-essentials",
      number: "01",
      courseId: "essentials",
      courseBadge: "AI ESSENTIALS",
      courseName: "AI Essentials",
      title: "I use AI, but I've never coded",
      description:
        "For students, freelancers, founders and working professionals. Learn to use AI properly and automate your work with no code.",
      note: null,
    },
    {
      id: "path-mastery",
      number: "02",
      courseId: "mastery",
      courseBadge: "AI MASTERY",
      courseName: "AI Mastery",
      title: "I can read Python or JavaScript",
      description:
        "For developers and technical builders. Build chatbots, agents and apps, and ship them.",
      note: "Not sure you're ready? Start with AI Essentials.",
    },
  ] satisfies ApproachPathRow[],
};

function usePathRowReveal<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  options: { y?: number; delay?: number } = {}
) {
  const { y = 40, delay = 0 } = options;

  useEffect(() => {
    const el = ref.current;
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
        y,
        opacity: 0,
        duration: 0.78,
        delay,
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
  }, [delay, ref, y]);
}

function WhereToStartRow({
  row,
  ctaLabel,
  index,
  onSelect,
}: {
  row: ApproachPathRow;
  ctaLabel: string;
  index: number;
  onSelect: (row: ApproachPathRow) => void;
}) {
  const rowRef = useRef<HTMLAnchorElement | null>(null);
  usePathRowReveal(rowRef, { y: 40, delay: index * 0.08 });

  const isMastery = row.courseId === "mastery";

  return (
    <a
      ref={rowRef}
      href={`#course-card-${row.courseId}`}
      onClick={(e) => {
        e.preventDefault();
        onSelect(row);
      }}
      className="group grid min-h-[56px] w-full grid-cols-1 py-[36px] text-left transition-[background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#0B0B0C]/[0.04] focus-visible:bg-[#0B0B0C]/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#0B0B0C] md:grid-cols-[40px_1fr] md:gap-x-[var(--space-24)] lg:grid-cols-[40px_1fr_auto] lg:items-center"
    >
      <span className="type-number hidden text-[#5B574E] md:col-start-1 md:row-start-1 md:block md:self-start md:pt-[6px]">
        {row.number}
      </span>

      <div className="order-2 mt-[var(--space-12)] min-w-0 md:order-none md:col-start-2 md:row-start-1 md:mt-0">
        <h4 className="type-title-l text-[#0B0B0C]">{row.title}</h4>
        <p className="type-body mt-[var(--space-8)] max-w-[56ch]! text-[#4A463F]">
          {row.description}
        </p>
        {row.note && (
          <p className="type-meta mt-[var(--space-8)] text-[#4A463F]">
            {row.note}
          </p>
        )}
      </div>

      <div className="contents md:col-start-2 md:row-start-2 md:mt-[var(--space-20)] md:flex md:flex-wrap md:items-center md:gap-[var(--space-20)] lg:col-start-3 lg:row-start-1 lg:mt-0 lg:flex-nowrap lg:justify-self-end lg:self-center">
        <span
          className={`type-label order-1 inline-block w-fit justify-self-start rounded-full px-[var(--space-12)] py-[var(--space-4)] md:order-none ${
            isMastery
              ? "bg-[#D4FF3F] text-[#0B0B0C]"
              : "bg-[#0B0B0C] text-[#F3EFE6]"
          }`}
        >
          {row.courseBadge}
        </span>

        <span className="type-ui-strong order-3 mt-[var(--space-16)] inline-flex w-fit items-center gap-[var(--space-8)] justify-self-start whitespace-nowrap text-[#0B0B0C] md:order-none md:mt-0">
          <span>{ctaLabel}</span>
          <ArrowRight
            className="h-5 w-5 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:translate-none motion-reduce:transform-none [@media(hover:hover)_and_(pointer:fine)]:motion-safe:group-hover:translate-x-[6px] [@media(hover:hover)_and_(pointer:fine)]:motion-safe:group-focus-visible:translate-x-[6px]"
            aria-hidden="true"
          />
        </span>
      </div>
    </a>
  );
}

interface ApproachPathRowsProps {
  onHighlightCourse?: (courseId: CourseId) => void;
}

export function ApproachPathRows({ onHighlightCourse }: ApproachPathRowsProps) {
  const { scrollTo } = useSmoothScroll();
  const rawWhatsappUrl: string = ACADEMY_CONFIG.brand.whatsappUrl ?? "";
  const whatsappUrl =
    rawWhatsappUrl.trim().length > 0 ? rawWhatsappUrl.trim() : null;

  const linksRef = useRef<HTMLDivElement | null>(null);
  usePathRowReveal(linksRef, { y: 40, delay: 0.16 });

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handleSelectRow = (row: ApproachPathRow) => {
    scrollTo(`#course-card-${row.courseId}`);
    onHighlightCourse?.(row.courseId);
  };

  const linkClass =
    "text-[#0B0B0C] underline decoration-[#0B0B0C] decoration-1 underline-offset-4 transition-[text-decoration-thickness] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#0B0B0C]";

  return (
    <div className="mt-[var(--space-64)]">
      <p className="type-label text-[#5B574E]">
        {APPROACH_PATH_ROWS_CONFIG.label}
      </p>

      <div className="mt-[20px] divide-y divide-[#0B0B0C]/12 border-y border-[#0B0B0C]/12">
        {APPROACH_PATH_ROWS_CONFIG.rows.map((row, index) => (
          <WhereToStartRow
            key={row.id}
            row={row}
            ctaLabel={APPROACH_PATH_ROWS_CONFIG.ctaLabel}
            index={index}
            onSelect={handleSelectRow}
          />
        ))}
      </div>

      <div
        ref={linksRef}
        className="type-ui mt-[28px] flex flex-wrap items-center gap-x-[var(--space-12)] gap-y-[var(--space-8)] text-[#2A2823]"
      >
        <span>{APPROACH_PATH_ROWS_CONFIG.quizPrompt}</span>
        <a
          href="#course-selector-quiz"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("#course-selector-quiz");
          }}
          className={linkClass}
        >
          {APPROACH_PATH_ROWS_CONFIG.quizLinkLabel} →
        </a>

        {whatsappUrl && (
          <>
            <span aria-hidden="true" className="text-[#4A463F]">
              &middot;
            </span>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer noopener"
              className={linkClass}
            >
              {APPROACH_PATH_ROWS_CONFIG.whatsappLinkLabel} →
            </a>
          </>
        )}
      </div>
    </div>
  );
}
