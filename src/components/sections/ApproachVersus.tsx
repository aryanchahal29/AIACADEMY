"use client";

import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ACADEMY_CONFIG, type ApproachVersusCard } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { trackEvent } from "@/lib/analytics";

const EASE_EDITORIAL = "cubic-bezier(0.22, 1, 0.36, 1)";
const ROW_STAGGER_BASE_MS = 300;
const ROW_STAGGER_STEP_MS = 80;
const CIRCLE_STAGGER_BASE_MS = 360;
const CHECK_STAGGER_BASE_MS = 440;
const CHECK_STAGGER_STEP_MS = 90;

type CardVariant = "usual" | "youvo";

interface RevealState {
  armed: boolean;
  revealed: boolean;
  settled: boolean;
}

const INITIAL_REVEAL_STATE: RevealState = {
  armed: false,
  revealed: false,
  settled: false,
};

const CARD_THEMES: Record<
  CardVariant,
  {
    surface: string;
    hover: string;
    label: string;
    title: string;
    summary: string;
    hairline: string;
    rowText: string;
    delayMs: number;
  }
> = {
  usual: {
    surface: "bg-[var(--surface-card)]/95 border border-[#0B0B0C]/12 shadow-none",
    hover: "",
    label: "text-[#5B574E]",
    title: "text-[#2A2823]",
    summary: "text-[#4A463F]",
    hairline: "bg-[#0B0B0C]/12",
    rowText: "text-[#4A463F]",
    delayMs: 0,
  },
  youvo: {
    surface:
      "theme-dark bg-[#0B0B0C] border border-[#F3EFE6]/14 shadow-[0_14px_34px_rgba(11,11,12,0.16)]",
    hover:
      "[@media(hover:hover)_and_(pointer:fine)]:motion-safe:hover:-translate-y-[4px] [@media(hover:hover)_and_(pointer:fine)]:motion-safe:hover:shadow-[0_22px_48px_rgba(11,11,12,0.28)]",
    label: "text-[#B5B1A6]",
    title: "text-[#F3EFE6]",
    summary: "text-[#C9C5BA]",
    hairline: "bg-[#F3EFE6]/14",
    rowText: "text-[#F3EFE6]",
    delayMs: 120,
  },
};

function VsBadge({
  label,
  isHidden,
  isAnimated,
  settled,
}: {
  label: string;
  isHidden: boolean;
  isAnimated: boolean;
  settled: boolean;
}) {
  const style: React.CSSProperties | undefined =
    isAnimated && !settled
      ? {
          opacity: isHidden ? 0 : 1,
          transform: isHidden ? "scale(0.6)" : "scale(1)",
          transitionProperty: "transform, opacity",
          transitionDuration: "400ms",
          transitionTimingFunction: EASE_EDITORIAL,
          transitionDelay: "240ms",
        }
      : undefined;

  return (
    <div
      style={style}
      className="type-label flex h-[56px] w-[56px] select-none items-center justify-center rounded-full bg-[#D4FF3F] text-[#0B0B0C] ring-4 ring-[#F3EFE6]"
    >
      {label}
    </div>
  );
}

function VersusRowIcon({
  variant,
  index,
  isHidden,
  isAnimated,
}: {
  variant: CardVariant;
  index: number;
  isHidden: boolean;
  isAnimated: boolean;
}) {
  if (variant === "usual") {
    return (
      <span className="mt-[4px] flex h-5 w-5 shrink-0 items-center justify-center">
        <X className="h-4 w-4 text-[#6B665C]" strokeWidth={2} aria-hidden="true" />
      </span>
    );
  }

  const circleStyle: React.CSSProperties | undefined = isAnimated
    ? {
        opacity: isHidden ? 0 : 1,
        transform: isHidden ? "scale(0.5)" : "scale(1)",
        transitionProperty: "transform, opacity",
        transitionDuration: "320ms",
        transitionTimingFunction: EASE_EDITORIAL,
        transitionDelay: `${CIRCLE_STAGGER_BASE_MS + index * CHECK_STAGGER_STEP_MS}ms`,
      }
    : undefined;

  const checkStyle: React.CSSProperties | undefined = isAnimated
    ? {
        transitionProperty: "stroke-dashoffset",
        transitionDuration: "300ms",
        transitionTimingFunction: EASE_EDITORIAL,
        transitionDelay: `${CHECK_STAGGER_BASE_MS + index * CHECK_STAGGER_STEP_MS}ms`,
      }
    : undefined;

  return (
    <span
      style={circleStyle}
      className="mt-[4px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D4FF3F]"
    >
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M5.5 10.5L8.5 13.5L14.5 6.8"
          stroke="#0B0B0C"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={18}
          strokeDashoffset={isHidden ? 18 : 0}
          style={checkStyle}
        />
      </svg>
    </span>
  );
}

function VersusCard({
  card,
  variant,
  hairlineRef,
  isHidden,
  isAnimated,
  settled,
}: {
  card: ApproachVersusCard;
  variant: CardVariant;
  hairlineRef?: React.RefObject<HTMLDivElement | null>;
  isHidden: boolean;
  isAnimated: boolean;
  settled: boolean;
}) {
  const theme = CARD_THEMES[variant];
  const hoverReady = variant === "youvo" && (!isAnimated || settled);

  const cardStyle: React.CSSProperties | undefined =
    isAnimated && !settled
      ? {
          opacity: isHidden ? 0 : 1,
          transform: isHidden ? "translate3d(0, 40px, 0)" : "translate3d(0, 0, 0)",
          transitionProperty: "transform, opacity",
          transitionDuration: "650ms",
          transitionTimingFunction: EASE_EDITORIAL,
          transitionDelay: `${theme.delayMs}ms`,
        }
      : undefined;

  const hoverTransitionClass = hoverReady
    ? "transition-[transform,translate,box-shadow] duration-[240ms] delay-0 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    : "";

  return (
    <article
      style={cardStyle}
      className={`rounded-[var(--radius-card)] p-[24px] md:row-span-5 md:grid md:grid-rows-subgrid md:p-[40px] ${
        theme.surface
      } ${hoverReady ? theme.hover : ""} ${hoverTransitionClass}`}
    >
      <p className={`type-label ${theme.label}`}>{card.label}</p>
      <h3 className={`type-display-m mt-[16px] ${theme.title}`}>{card.title}</h3>
      <p className={`type-meta mt-[12px] pb-[32px] ${theme.summary}`}>
        {card.summary}
      </p>
      <div
        ref={hairlineRef}
        aria-hidden="true"
        className={`h-[1px] w-full ${theme.hairline}`}
      />
      <ul className="space-y-[20px] pt-[28px]">
        {card.rows.map((row, idx) => {
          const rowStyle: React.CSSProperties | undefined = isAnimated
            ? {
                opacity: isHidden ? 0 : 1,
                transform: isHidden
                  ? "translate3d(0, 10px, 0)"
                  : "translate3d(0, 0, 0)",
                transitionProperty: "transform, opacity",
                transitionDuration: "600ms",
                transitionTimingFunction: EASE_EDITORIAL,
                transitionDelay: `${ROW_STAGGER_BASE_MS + idx * ROW_STAGGER_STEP_MS}ms`,
              }
            : undefined;

          return (
            <li key={row} style={rowStyle} className="flex items-start gap-[12px]">
              <VersusRowIcon
                variant={variant}
                index={idx}
                isHidden={isHidden}
                isAnimated={isAnimated}
              />
              <span className={`type-body min-w-0 ${theme.rowText}`}>{row}</span>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

/**
 * First half of Approach ("01 — Approach"): editorial versus comparison
 * pitting passive tutorial-hopping against live, reviewed hands-on learning.
 */
export function ApproachVersus() {
  const { scrollTo } = useSmoothScroll();
  const gridRef = useRef<HTMLDivElement | null>(null);
  const leftHairlineRef = useRef<HTMLDivElement | null>(null);
  const [hairlineY, setHairlineY] = useState<number | null>(null);
  const [revealState, setRevealState] = useState<RevealState>(
    INITIAL_REVEAL_STATE
  );

  // Measure left hairline layout Y relative to gridRef (immune to reveal transforms)
  useEffect(() => {
    let active = true;
    let measureRaf = 0;

    const measureHairline = () => {
      if (!active) return;
      const grid = gridRef.current;
      const hairline = leftHairlineRef.current;
      if (!grid || !hairline || grid.offsetWidth === 0) return;

      let y = 0;
      let el: HTMLElement | null = hairline;
      while (el && el !== grid) {
        y += el.offsetTop;
        el = el.offsetParent as HTMLElement | null;
      }

      const nextY =
        el === grid
          ? Math.round(y + hairline.offsetHeight / 2)
          : Math.round(
              hairline.getBoundingClientRect().top -
                grid.getBoundingClientRect().top +
                hairline.getBoundingClientRect().height / 2
            );

      setHairlineY((prev) => (prev === nextY ? prev : nextY));
    };

    measureRaf = window.requestAnimationFrame(measureHairline);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measureHairline);
      if (gridRef.current) observer.observe(gridRef.current);
      if (leftHairlineRef.current) observer.observe(leftHairlineRef.current);
    }

    let fontsListening = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(measureHairline).catch(() => {});
    }
    if (document.fonts?.addEventListener) {
      document.fonts.addEventListener("loadingdone", measureHairline);
      fontsListening = true;
    }

    window.addEventListener("resize", measureHairline, { passive: true });

    return () => {
      active = false;
      window.cancelAnimationFrame(measureRaf);
      observer?.disconnect();
      window.removeEventListener("resize", measureHairline);
      if (fontsListening && document.fonts?.removeEventListener) {
        document.fonts.removeEventListener("loadingdone", measureHairline);
      }
    };
  }, []);

  // Progressive-enhancement scroll reveal sequence
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      return;
    }

    if (grid.getBoundingClientRect().top <= window.innerHeight * 0.94) {
      return;
    }

    let cancelled = false;
    let didArm = false;
    let didReveal = false;
    let observer: IntersectionObserver | null = null;
    let scrollListening = false;
    let armRaf = 0;
    let revealRaf = 0;
    let failSafeTimer = 0;
    let settleTimer = 0;

    const cleanupTriggers = () => {
      observer?.disconnect();
      observer = null;
      if (scrollListening) {
        window.removeEventListener("scroll", onScrollFallback);
        scrollListening = false;
      }
      if (failSafeTimer) {
        window.clearTimeout(failSafeTimer);
        failSafeTimer = 0;
      }
    };

    const reveal = () => {
      if (didReveal || cancelled) return;
      didReveal = true;
      cleanupTriggers();

      if (!didArm) {
        if (armRaf) {
          window.cancelAnimationFrame(armRaf);
          armRaf = 0;
        }
        return;
      }

      // Double-RAF guarantees armed hidden styles paint before transitioning
      revealRaf = window.requestAnimationFrame(() => {
        if (cancelled) return;
        revealRaf = window.requestAnimationFrame(() => {
          if (cancelled) return;
          setRevealState({ armed: true, revealed: true, settled: false });
          settleTimer = window.setTimeout(() => {
            if (!cancelled) {
              setRevealState({ armed: true, revealed: true, settled: true });
            }
          }, 1000);
        });
      });
    };

    const onScrollFallback = () => {
      if (!grid.isConnected) return;
      if (grid.getBoundingClientRect().top <= window.innerHeight * 0.94) {
        reveal();
      }
    };

    armRaf = window.requestAnimationFrame(() => {
      if (cancelled || didReveal) return;
      didArm = true;
      setRevealState({ armed: true, revealed: false, settled: false });
    });

    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          reveal();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(grid);

    window.addEventListener("scroll", onScrollFallback, { passive: true });
    scrollListening = true;

    failSafeTimer = window.setTimeout(reveal, 1800);

    return () => {
      cancelled = true;
      cleanupTriggers();
      if (armRaf) window.cancelAnimationFrame(armRaf);
      if (revealRaf) window.cancelAnimationFrame(revealRaf);
      if (settleTimer) window.clearTimeout(settleTimer);
    };
  }, []);

  const { versus } = ACADEMY_CONFIG.approach;
  const isAnimated = revealState.armed;
  const isHidden = revealState.armed && !revealState.revealed;
  const settled = revealState.settled;

  const ctaLinkClass =
    "inline-flex min-h-[48px] items-center md:min-h-0 text-[#0B0B0C] underline decoration-[#0B0B0C] decoration-1 underline-offset-4 transition-[text-decoration-thickness] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#0B0B0C]";

  return (
    <>
      <div className="mt-[var(--space-48)] grid grid-cols-1 gap-y-[24px] lg:grid-cols-12 lg:items-end lg:gap-x-[var(--space-24)] lg:gap-y-0">
        <TextReveal className="lg:col-start-1 lg:col-end-8">
          <h2 className="type-display-l max-w-[20ch]! text-[#0B0B0C]">
            {versus.headlinePrefix}
            <em className="italic">{versus.headlineItalic}</em>
          </h2>
        </TextReveal>

        <p className="type-lead max-w-[40ch]! text-[#4A463F] lg:col-start-9 lg:col-span-4">
          {versus.lead}
        </p>
      </div>

      {/*
        Mobile stacks with 10px row-gap around a 0px-tall VS slot (10 + 0 + 10 = 20px total gap,
        keeping the badge dead-center), while md+ switches to 2-column subgrid with 20px seam.
      */}
      <div
        ref={gridRef}
        className="relative mt-[56px] grid grid-cols-1 gap-x-[20px] gap-y-[10px] md:grid-cols-2 md:grid-rows-[auto_auto_auto_1px_1fr] md:gap-y-0"
      >
        <VersusCard
          card={versus.leftCard}
          variant="usual"
          hairlineRef={leftHairlineRef}
          isHidden={isHidden}
          isAnimated={isAnimated}
          settled={settled}
        />

        <div
          aria-hidden="true"
          className="relative z-20 flex h-0 items-center justify-center md:hidden"
        >
          <VsBadge
            label={versus.vsLabel}
            isHidden={isHidden}
            isAnimated={isAnimated}
            settled={settled}
          />
        </div>

        <VersusCard
          card={versus.rightCard}
          variant="youvo"
          isHidden={isHidden}
          isAnimated={isAnimated}
          settled={settled}
        />

        <div
          aria-hidden="true"
          style={hairlineY !== null ? { top: `${hairlineY}px` } : undefined}
          className="absolute left-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 md:top-[220px] md:flex"
        >
          <VsBadge
            label={versus.vsLabel}
            isHidden={isHidden}
            isAnimated={isAnimated}
            settled={settled}
          />
        </div>
      </div>

      {ACADEMY_CONFIG.approachCtaLine && (
        <div className="type-ui mt-[40px] flex flex-col items-start gap-y-[var(--space-8)] text-[#2A2823] md:flex-row md:flex-wrap md:items-center md:gap-x-[var(--space-16)]">
          <span>{versus.ctaLine.prompt}</span>

          <a
            href="#courses"
            onClick={(e) => {
              e.preventDefault();
              trackEvent("approach_courses_click", {
                location: "approach_versus_cta",
                label: versus.ctaLine.coursesLinkLabel,
              });
              scrollTo("#courses");
            }}
            className={ctaLinkClass}
          >
            {versus.ctaLine.coursesLinkLabel} →
          </a>

          <a
            href="#course-selector-quiz"
            onClick={(e) => {
              e.preventDefault();
              trackEvent("approach_quiz_click", {
                location: "approach_versus_cta",
                label: versus.ctaLine.quizLinkLabel,
              });
              scrollTo("#course-selector-quiz");
            }}
            className={ctaLinkClass}
          >
            {versus.ctaLine.quizLinkLabel} →
          </a>
        </div>
      )}
    </>
  );
}
