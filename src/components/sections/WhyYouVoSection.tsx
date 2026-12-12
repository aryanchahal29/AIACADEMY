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
import { ApproachVersus } from "@/components/sections/ApproachVersus";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

const introStyle = ACADEMY_CONFIG.approachIntroStyle;
const isLegacyApproach = ACADEMY_CONFIG.approachStyle === "legacy";

const LazyApproachIntroLegacy =
  introStyle === "legacy"
    ? dynamic(() =>
        import("./ApproachIntroLegacy").then((mod) => mod.ApproachIntroLegacy)
      )
    : null;

const LazyApproachIntroTimeline =
  introStyle === "timeline"
    ? dynamic(() =>
        import("./ApproachIntroTimeline").then(
          (mod) => mod.ApproachIntroTimeline
        )
      )
    : null;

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
    visibleFacts.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3";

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

        {/* First half: versus comparison (default), timeline archive, or legacy intro */}
        {introStyle === "legacy" && LazyApproachIntroLegacy ? (
          <LazyApproachIntroLegacy />
        ) : (
          <>
            {introStyle === "timeline" && LazyApproachIntroTimeline ? (
              <LazyApproachIntroTimeline />
            ) : (
              <ApproachVersus />
            )}

            {visibleFacts.length >= 2 && (
              <div
                className={`mt-[var(--space-64)] grid grid-cols-1 divide-y divide-[var(--surface-border)] border-y border-[var(--surface-border)] sm:divide-x sm:divide-y-0 ${factGridColsClass}`}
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
          </>
        )}

        {/* Second half: untouched */}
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
