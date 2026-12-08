"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ACADEMY_CONFIG, type StatCounterItem } from "@/config/academy";

gsap.registerPlugin(ScrollTrigger);

function AnimatedStat({ stat }: { stat: StatCounterItem }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [displayValue, setDisplayValue] = useState<string>(
    stat.isPlaceholder && stat.placeholderDisplay
      ? stat.placeholderDisplay
      : `${stat.prefix ?? ""}0${stat.suffix}`
  );

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // If real target is configured (numericTarget > 0), animate straight to it.
    // If still placeholder (numericTarget === 0), run a brief mechanical roll then settle on "[X]+".
    const triggerCounter = () => {
      if (reduced) {
        setDisplayValue(
          stat.isPlaceholder && stat.placeholderDisplay
            ? stat.placeholderDisplay
            : `${stat.prefix ?? ""}${stat.numericTarget}${stat.suffix}`
        );
        return;
      }

      if (stat.numericTarget > 0) {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: stat.numericTarget,
          duration: 1.35,
          ease: "power2.out",
          onUpdate: () => {
            setDisplayValue(
              `${stat.prefix ?? ""}${Math.round(obj.val)}${stat.suffix}`
            );
          },
        });
      } else {
        const obj = { step: 0 };
        gsap.to(obj, {
          step: 100,
          duration: 1.1,
          ease: "power2.out",
          onUpdate: () => {
            const p = Math.round(obj.step);
            if (p < 96) {
              setDisplayValue(`${String(p).padStart(2, "0")}${stat.suffix}`);
            } else {
              setDisplayValue(stat.placeholderDisplay || `[X]${stat.suffix}`);
            }
          },
        });
      }
    };

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      once: true,
      onEnter: triggerCounter,
    });

    return () => st.kill();
  }, [stat]);

  return (
    <div
      ref={hostRef}
      className="border-t border-[var(--surface-border)] pt-5 pb-2"
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-serif text-4xl tracking-tight text-[var(--surface-fg)] sm:text-5xl">
          {displayValue}
        </span>
        {stat.isPlaceholder && (
          <span className="rounded-full bg-[#D4FF3F] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#0B0B0C]">
            PLACEHOLDER
          </span>
        )}
      </div>
      <p className="mt-2 text-sm font-medium text-[var(--surface-fg)]">
        {stat.label}
      </p>
      {stat.isPlaceholder && (
        <p className="mt-0.5 font-mono text-[11px] text-[var(--surface-muted)]">
          {stat.note}
        </p>
      )}
    </div>
  );
}

export function WhyYouVoSection() {
  const statementRef = useRef<HTMLParagraphElement | null>(null);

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
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            end: "bottom 42%",
            scrub: 0.6,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="why-youvo"
      className="relative py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex items-center justify-between border-b border-[var(--surface-border)] pb-4">
          <span className="font-mono text-xs tracking-[0.2em] text-[var(--surface-muted)]">
            {ACADEMY_CONFIG.whyYouVo.sectionLabel}
          </span>
          <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--surface-muted)]">
            POWER → INTELLIGENCE
          </span>
        </div>

        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Scroll-Highlighted Big Editorial Statement */}
          <div className="lg:col-span-7">
            <p
              ref={statementRef}
              className="font-serif text-[clamp(2.15rem,4.3vw,3.85rem)] leading-[1.08] tracking-[-0.02em] text-[var(--surface-fg)]"
            >
              {ACADEMY_CONFIG.whyYouVo.statementWords.map((word, idx) => (
                <span
                  key={`${word.text}-${idx}`}
                  className={`scroll-word inline-block mr-[0.24em] ${
                    word.italic ? "italic" : ""
                  }`}
                >
                  {word.text}
                </span>
              ))}
            </p>
          </div>

          {/* Right Column: Honest Philosophy + 3 Stat Counters */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-5">
            <div className="rounded-3xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-6 sm:p-8">
              <h2 className="text-lg font-semibold tracking-tight text-[var(--surface-fg)]">
                {ACADEMY_CONFIG.whyYouVo.approachHeading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--surface-muted)] sm:text-base">
                {ACADEMY_CONFIG.whyYouVo.approachBody}
              </p>
            </div>

            <div className="space-y-4">
              {ACADEMY_CONFIG.whyYouVo.stats.map((stat) => (
                <AnimatedStat key={stat.id} stat={stat} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
