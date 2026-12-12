"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ACADEMY_CONFIG,
  resolveConfigCopy,
  type CourseId,
  type FactCounterItem,
} from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

const isLegacyApproach = ACADEMY_CONFIG.approachStyle === "legacy";

const LazyApproachPersonas = isLegacyApproach
  ? dynamic(() =>
      import("./ApproachPersonas").then((mod) => mod.ApproachPersonas)
    )
  : null;

const LazyTrustStrip = ACADEMY_CONFIG.showTrustStrip
  ? dynamic(() => import("./TrustStrip").then((mod) => mod.TrustStrip))
  : null;

const LazyApproachClosingPanel = isLegacyApproach
  ? dynamic(() =>
      import("./ApproachClosingPanel").then((mod) => mod.ApproachClosingPanel)
    )
  : null;

const LazyApproachPathRows = !isLegacyApproach
  ? dynamic(() =>
      import("./ApproachPathRows").then((mod) => mod.ApproachPathRows)
    )
  : null;

interface WhyYouVoSectionProps {
  onHighlightCourse?: (courseId: CourseId) => void;
}

function useRevealOnScroll<T extends HTMLElement>(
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

function FactCounterTile({
  fact,
  resolvedValue,
}: {
  fact: FactCounterItem;
  resolvedValue: string;
}) {
  const tileRef = useRef<HTMLDivElement | null>(null);
  const raw = resolvedValue.trim();

  const match = raw.match(/^(\d[\d,]*)(.*)$/);
  const numPart = match ? match[1] : "";
  const targetNum = match
    ? Number.parseInt(numPart.replace(/,/g, ""), 10)
    : null;
  const hasCommas = numPart.includes(",");
  const suffix = match ? match[2] : "";

  const [display, setDisplay] = useState(raw);

  useEffect(() => {
    if (targetNum === null) return;
    const el = tileRef.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () => {
          const obj = { v: 0 };
          gsap.to(obj, {
            v: targetNum,
            duration: 0.8,
            ease: "power3.out",
            onUpdate: () => {
              const val = Math.round(obj.v);
              const formatted = hasCommas
                ? val.toLocaleString("en-US")
                : String(val);
              setDisplay(`${formatted}${suffix}`);
            },
            onComplete: () => setDisplay(raw),
          });
        },
      });
    }, el);

    return () => ctx.revert();
  }, [hasCommas, raw, suffix, targetNum]);

  return (
    <div
      ref={tileRef}
      className="py-[var(--space-20)] sm:px-[var(--space-24)] sm:first:pl-0 sm:last:pr-0"
    >
      <span className="type-display-m block tabular-nums text-[#0B0B0C]">
        {display}
      </span>
      <p className="type-label mt-[var(--space-8)] text-[#4A463F]">
        {fact.label}
      </p>
    </div>
  );
}

export function WhyYouVoSection({ onHighlightCourse }: WhyYouVoSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const statementRef = useRef<HTMLSpanElement | null>(null);
  const howItRunsCardRef = useRef<HTMLDivElement | null>(null);

  useRevealOnScroll(howItRunsCardRef, { y: 24, delay: 0 });

  useEffect(() => {
    const el = statementRef.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const words = el.querySelectorAll<HTMLSpanElement>(".scroll-word");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0.72 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            end: "bottom 42%",
            scrub: 0.6,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const { approach } = ACADEMY_CONFIG;

  const factItems: readonly FactCounterItem[] = approach.facts;
  const visibleFacts = factItems
    .map((fact) => ({
      fact,
      resolvedValue: resolveConfigCopy(fact.valueDisplay),
    }))
    .filter(
      (entry): entry is { fact: FactCounterItem; resolvedValue: string } =>
        entry.resolvedValue !== null
    );

  const factGridColsClass =
    visibleFacts.length === 1
      ? "sm:grid-cols-1"
      : visibleFacts.length === 2
      ? "sm:grid-cols-2"
      : "sm:grid-cols-3";

  return (
    <section
      id="why-youvo"
      data-theme="light"
      className="theme-light youvo-section relative bg-[var(--surface-bg)] pt-[clamp(72px,8vw,112px)]"
    >
      <div className="youvo-container">
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="type-label text-[var(--surface-label)]">
            {approach.sectionLabel}
          </span>
        </div>

        {/* B1: 5/7 sticky two-column layout */}
        <div className="mt-[var(--space-48)] grid grid-cols-1 gap-[var(--space-24)] lg:grid-cols-12">
          <div className="lg:sticky lg:top-[120px] lg:col-span-5 lg:self-start">
            <h2 className="type-display-l text-[#2A2823]">
              <span ref={statementRef}>
                {approach.statementWords.map((word, idx) => (
                  <span
                    key={`${word.text}-${idx}`}
                    className={`scroll-word mr-[0.22em] inline-block ${
                      word.italic ? "italic" : ""
                    }`}
                  >
                    {word.text}
                  </span>
                ))}
              </span>
            </h2>
          </div>

          <div className="flex flex-col gap-[var(--space-32)] lg:col-span-7">
            <div
              ref={howItRunsCardRef}
              className="rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card)]/90 p-[var(--space-24)] md:p-[40px]"
            >
              <h3 className="type-title-l text-[#0B0B0C]">
                {approach.cardTitle}
              </h3>

              <ol className="mt-[var(--space-24)]">
                {approach.howItRunsSteps.map((step) => (
                  <li
                    key={step.number}
                    className="flex flex-col gap-[var(--space-8)] border-t border-[var(--surface-border)] py-[var(--space-20)] last:pb-0 sm:flex-row sm:items-baseline sm:gap-[var(--space-24)]"
                  >
                    <span className="type-number shrink-0 text-[#5B574E] sm:w-8">
                      {step.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h4 className="type-title text-[#0B0B0C]">
                        {step.title}
                      </h4>
                      <p className="type-body mt-[var(--space-4)] text-[#4A463F]">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {visibleFacts.length > 0 && (
              <div
                className={`grid grid-cols-1 divide-y divide-[var(--surface-border)] border-y border-[var(--surface-border)] sm:divide-x sm:divide-y-0 ${factGridColsClass}`}
              >
                {visibleFacts.map(({ fact, resolvedValue }) => (
                  <FactCounterTile
                    key={fact.id}
                    fact={fact}
                    resolvedValue={resolvedValue}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Restored legacy blocks or archived calm path rows */}
        {isLegacyApproach ? (
          <>
            {LazyApproachPersonas ? (
              <LazyApproachPersonas onHighlightCourse={onHighlightCourse} />
            ) : null}
            {LazyTrustStrip ? (
              <LazyTrustStrip onScrollToHash={(hash) => scrollTo(hash)} />
            ) : null}
            {LazyApproachClosingPanel ? <LazyApproachClosingPanel /> : null}
          </>
        ) : LazyApproachPathRows ? (
          <LazyApproachPathRows onHighlightCourse={onHighlightCourse} />
        ) : null}
      </div>
    </section>
  );
}
