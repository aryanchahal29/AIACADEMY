"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface ApproachHowItRunsStep {
  number: string;
  title: string;
  description: string;
}

export const TIMELINE_INTRO_CONFIG = {
  statementWords: [
    { text: "AI", italic: false },
    { text: "tools", italic: false },
    { text: "change", italic: false },
    { text: "every", italic: false },
    { text: "month.", italic: false },
    { text: "The", italic: false },
    { text: "thinking", italic: true },
    { text: "behind", italic: false },
    { text: "them", italic: false },
    { text: "doesn't.", italic: false },
  ],
  statementLead:
    "I teach how these models work, where they break, and how to build things you can trust.",
  cardTitle: "How the classes run",
  howItRunsSteps: [
    {
      number: "01",
      title: "A real task",
      description:
        "Every session starts with something you'd do at work or study.",
    },
    {
      number: "02",
      title: "I build it live",
      description: "On screen, mistakes included, so you see how I think.",
    },
    {
      number: "03",
      title: "You build yours",
      description: "Then I review it and send written feedback.",
    },
  ] satisfies ApproachHowItRunsStep[],
};

interface TimelineProgressState {
  ready: boolean;
  reduced: boolean;
  currentIdx: number;
  reachedUpTo: number;
}

function getTimelineNodeClass(
  idx: number,
  state: TimelineProgressState
): string {
  if (!state.ready || state.reduced || idx <= state.reachedUpTo) {
    return "bg-[#0B0B0C] border-[1.5px] border-[#0B0B0C]";
  }
  if (idx === state.currentIdx) {
    return "bg-[#D4FF3F] border-2 border-[#0B0B0C]";
  }
  return "bg-[#F3EFE6] border-[1.5px] border-[#0B0B0C]";
}

function HowClassesRunTimeline({
  steps,
}: {
  steps: readonly ApproachHowItRunsStep[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const desktopTrackRef = useRef<HTMLDivElement | null>(null);
  const desktopFillRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileFillRef = useRef<HTMLDivElement | null>(null);
  const desktopNodeRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const mobileNodeRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [mobileTrackHeight, setMobileTrackHeight] = useState<number | null>(
    null
  );

  const [timelineState, setTimelineState] = useState<TimelineProgressState>({
    ready: false,
    reduced: false,
    currentIdx: -1,
    reachedUpTo: steps.length - 1,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const measureMobileSpan = () => {
      const first = mobileNodeRefs.current[0];
      const last = mobileNodeRefs.current[steps.length - 1];
      if (!first || !last) return;
      const r1 = first.getBoundingClientRect();
      const r2 = last.getBoundingClientRect();
      if (r2.top > r1.top) {
        setMobileTrackHeight(Math.round(r2.top - r1.top));
      }
    };

    measureMobileSpan();

    if (reduced) {
      const raf = window.requestAnimationFrame(() => {
        setTimelineState({
          ready: true,
          reduced: true,
          currentIdx: -1,
          reachedUpTo: steps.length - 1,
        });
      });
      if (desktopFillRef.current) {
        desktopFillRef.current.style.transform = "scaleX(1)";
      }
      if (mobileFillRef.current) {
        mobileFillRef.current.style.transform = "scaleY(1)";
      }
      return () => window.cancelAnimationFrame(raf);
    }

    const computeRatios = (): number[] => {
      const isDesktop = window.innerWidth >= 768;
      if (isDesktop) {
        const track = desktopTrackRef.current;
        if (track) {
          const tr = track.getBoundingClientRect();
          if (tr.width > 0) {
            return steps.map((_, idx) => {
              const node = desktopNodeRefs.current[idx];
              if (!node) return idx === 0 ? 0.01 : idx / steps.length;
              const nr = node.getBoundingClientRect();
              return Math.max(
                0.01,
                Math.min(0.92, (nr.left + nr.width / 2 - tr.left) / tr.width)
              );
            });
          }
        }
        return [0.01, 0.35, 0.69];
      }

      const vTrack = mobileTrackRef.current;
      if (vTrack) {
        const tr = vTrack.getBoundingClientRect();
        if (tr.height > 0) {
          return steps.map((_, idx) => {
            const node = mobileNodeRefs.current[idx];
            if (!node) return idx === 0 ? 0.01 : idx / steps.length;
            const nr = node.getBoundingClientRect();
            return Math.max(
              0.01,
              Math.min(0.92, (nr.top + nr.height / 2 - tr.top) / tr.height)
            );
          });
        }
      }
      return [0.01, 0.34, 0.68];
    };

    const applyProgress = (rawProgress: number) => {
      const clamped = Math.max(0, Math.min(1, rawProgress));
      if (desktopFillRef.current) {
        desktopFillRef.current.style.transform = `scaleX(${clamped.toFixed(
          4
        )})`;
      }
      if (mobileFillRef.current) {
        mobileFillRef.current.style.transform = `scaleY(${clamped.toFixed(
          4
        )})`;
      }

      const ratios = computeRatios();
      let nextCurrent = -1;
      let nextReached = -1;

      if (clamped >= 0.95) {
        nextCurrent = -1;
        nextReached = steps.length - 1;
      } else {
        for (let i = steps.length - 1; i >= 0; i--) {
          if (clamped >= ratios[i]) {
            nextCurrent = i;
            nextReached = i - 1;
            break;
          }
        }
      }

      setTimelineState((prev) => {
        if (
          prev.ready &&
          !prev.reduced &&
          prev.currentIdx === nextCurrent &&
          prev.reachedUpTo === nextReached
        ) {
          return prev;
        }
        return {
          ready: true,
          reduced: false,
          currentIdx: nextCurrent,
          reachedUpTo: nextReached,
        };
      });
    };

    const st = ScrollTrigger.create({
      trigger: container,
      start: "top 85%",
      end: "top 45%",
      scrub: true,
      onUpdate: (self) => applyProgress(self.progress),
      onRefresh: (self) => {
        measureMobileSpan();
        applyProgress(self.progress);
      },
    });

    applyProgress(st.progress);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        measureMobileSpan();
        ScrollTrigger.refresh();
      });
      ro.observe(container);
    }

    return () => {
      ro?.disconnect();
      st.kill();
    };
  }, [steps]);

  const maxActiveIdx = Math.max(
    timelineState.reachedUpTo,
    timelineState.currentIdx
  );

  return (
    <div ref={containerRef} className="mt-[24px]">
      {/* Desktop & Tablet Horizontal Timeline */}
      <div className="relative hidden md:block">
        <div
          ref={desktopTrackRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-[6.25px] right-0 left-0 h-[1.5px] bg-[#0B0B0C]/20"
        />
        <div
          ref={desktopFillRef}
          aria-hidden="true"
          style={{ transform: "scaleX(1)" }}
          className="pointer-events-none absolute top-[6px] right-0 left-0 h-[2px] origin-left bg-[#0B0B0C]"
        />

        <ol className="relative z-10 grid grid-cols-3 gap-[var(--space-24)] lg:gap-[var(--space-40)]">
          {steps.map((step, idx) => {
            const isStepVisible =
              !timelineState.ready ||
              timelineState.reduced ||
              idx <= maxActiveIdx;

            const textAnimClass = timelineState.reduced
              ? ""
              : "transition-[opacity,translate] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:translate-none";

            const visibilityClass = isStepVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-[24px]";

            return (
              <li
                key={step.number}
                className="flex flex-col items-start text-left"
              >
                <span
                  ref={(el) => {
                    desktopNodeRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className={`h-[14px] w-[14px] shrink-0 rounded-full transition-colors duration-200 motion-reduce:transition-none ${getTimelineNodeClass(
                    idx,
                    timelineState
                  )}`}
                />

                <div
                  style={{
                    transitionDelay:
                      timelineState.ready &&
                      !timelineState.reduced &&
                      isStepVisible
                        ? `${idx * 80}ms`
                        : "0ms",
                  }}
                  className={`mt-[var(--space-20)] ${textAnimClass} ${visibilityClass}`}
                >
                  <span className="type-number block text-[#5B574E]">
                    {step.number}
                  </span>
                  <h4 className="type-title-l mt-[var(--space-8)] text-[#0B0B0C]">
                    {step.title}
                  </h4>
                  <p className="type-body mt-[var(--space-8)] max-w-[30ch]! text-[#4A463F] lg:max-w-[34ch]!">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Mobile Vertical Timeline (< 768px) */}
      <div className="relative pl-[32px] md:hidden">
        <div
          ref={mobileTrackRef}
          aria-hidden="true"
          style={
            mobileTrackHeight !== null
              ? { height: `${mobileTrackHeight}px`, bottom: "auto" }
              : undefined
          }
          className="pointer-events-none absolute top-[13px] bottom-[96px] left-[6.25px] w-[1.5px] bg-[#0B0B0C]/20"
        />
        <div
          ref={mobileFillRef}
          aria-hidden="true"
          style={{
            transform: "scaleY(1)",
            ...(mobileTrackHeight !== null
              ? { height: `${mobileTrackHeight}px`, bottom: "auto" }
              : {}),
          }}
          className="pointer-events-none absolute top-[13px] bottom-[96px] left-[6px] w-[2px] origin-top bg-[#0B0B0C]"
        />

        <ol className="relative z-10 flex flex-col gap-[32px]">
          {steps.map((step, idx) => {
            const isStepVisible =
              !timelineState.ready ||
              timelineState.reduced ||
              idx <= maxActiveIdx;

            const textAnimClass = timelineState.reduced
              ? ""
              : "transition-[opacity,translate] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:translate-none";

            const visibilityClass = isStepVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-[24px]";

            return (
              <li key={step.number} className="relative">
                <span
                  ref={(el) => {
                    mobileNodeRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className={`absolute top-[6px] -left-[32px] z-10 h-[14px] w-[14px] shrink-0 rounded-full transition-colors duration-200 motion-reduce:transition-none ${getTimelineNodeClass(
                    idx,
                    timelineState
                  )}`}
                />

                <div
                  style={{
                    transitionDelay:
                      timelineState.ready &&
                      !timelineState.reduced &&
                      isStepVisible
                        ? `${idx * 80}ms`
                        : "0ms",
                  }}
                  className={`${textAnimClass} ${visibilityClass}`}
                >
                  <span className="type-number block text-[#5B574E]">
                    {step.number}
                  </span>
                  <h4 className="type-title-l mt-[var(--space-8)] text-[#0B0B0C]">
                    {step.title}
                  </h4>
                  <p className="type-body mt-[var(--space-8)] text-[#4A463F]">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export function ApproachIntroTimeline() {
  const statementHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const statementRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const triggerEl = statementHeadingRef.current;
    const spanEl = statementRef.current;
    if (!triggerEl || !spanEl) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const words = spanEl.querySelectorAll<HTMLSpanElement>(".scroll-word");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { color: "#6B665C" },
        {
          color: "#0B0B0C",
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: triggerEl,
            start: "top 85%",
            end: "center 45%",
            scrub: 0.6,
          },
        }
      );
    }, triggerEl);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <div className="mt-[var(--space-48)]">
        <h2
          ref={statementHeadingRef}
          className="type-display-l max-w-[24ch]! text-[#0B0B0C]"
        >
          <span ref={statementRef}>
            {TIMELINE_INTRO_CONFIG.statementWords.map((word, idx) => (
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

        <p className="type-lead mt-[var(--space-24)] text-[#4A463F]">
          {TIMELINE_INTRO_CONFIG.statementLead}
        </p>
      </div>

      <div className="mt-[var(--space-64)]">
        <p className="type-label text-[#5B574E]">
          {TIMELINE_INTRO_CONFIG.cardTitle}
        </p>
        <HowClassesRunTimeline steps={TIMELINE_INTRO_CONFIG.howItRunsSteps} />
      </div>
    </>
  );
}
