"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ACADEMY_CONFIG,
  IS_DRAFT_MODE,
  type FactCounterItem,
} from "@/config/academy";

gsap.registerPlugin(ScrollTrigger);

function FactCounterRow({ fact }: { fact: FactCounterItem }) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const raw = fact.valueDisplay.trim();
  const isEmpty = raw.length === 0;
  const isPlaceholder = /\[[^\]]+\]/.test(raw);
  const shouldHide = isEmpty || (!IS_DRAFT_MODE && isPlaceholder);

  const match = raw.match(/^(\d[\d,]*)(.*)$/);
  const numPart = match ? match[1] : "";
  const targetNum = match
    ? Number.parseInt(numPart.replace(/,/g, ""), 10)
    : null;
  const hasCommas = numPart.includes(",");
  const suffix = match ? match[2] : "";

  const [display, setDisplay] = useState(raw);

  useEffect(() => {
    if (shouldHide || targetNum === null) return;
    const el = rowRef.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const st = ScrollTrigger.create({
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

    return () => st.kill();
  }, [hasCommas, raw, shouldHide, suffix, targetNum]);

  if (shouldHide) return null;

  return (
    <div
      ref={rowRef}
      className="border-t border-[var(--surface-border)] pt-[var(--space-24)] pb-[var(--space-8)]"
    >
      <span className="font-serif text-[40px] leading-none tracking-[-0.015em] text-[#0B0B0C] tabular-nums sm:text-[48px]">
        {display}
      </span>
      <p className="mt-[var(--space-8)] text-[15px] font-medium text-[#2A2823]">
        {fact.label}
      </p>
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

  return (
    <section
      id="why-youvo"
      data-theme="light"
      className="theme-light youvo-section relative bg-[var(--surface-bg)] pt-[clamp(72px,8vw,112px)]"
    >
      <div className="youvo-container">
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="youvo-mono text-[var(--surface-label)]">
            {ACADEMY_CONFIG.approach.sectionLabel}
          </span>
        </div>

        {/* 48px below label row -> 5/7 sticky two-column layout */}
        <div className="mt-[var(--space-48)] grid grid-cols-1 gap-[var(--space-24)] lg:grid-cols-12">
          <div className="lg:sticky lg:top-[120px] lg:col-span-5 lg:self-start">
            <h2 className="font-serif text-[clamp(32px,3.6vw,48px)] leading-[1.08] tracking-[-0.015em] text-[#2A2823]">
              <span ref={statementRef}>
                {ACADEMY_CONFIG.approach.statementWords.map((word, idx) => (
                  <span
                    key={`${word.text}-${idx}`}
                    className={`scroll-word inline-block mr-[0.22em] ${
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
            <div className="rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card)]/90 p-[var(--space-24)] transition-[transform,box-shadow] duration-200 motion-reduce:transition-none motion-reduce:transform-none [@media(hover:hover)]:motion-safe:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_18px_40px_rgba(11,11,12,0.06)] md:p-[40px]">
              <h3 className="youvo-h3-sans text-[#2A2823]">
                {ACADEMY_CONFIG.approach.cardTitle}
              </h3>
              <p className="youvo-prose mt-[var(--space-16)] text-[17px] leading-[1.6] text-[#4A463F]">
                {ACADEMY_CONFIG.approach.cardBody}
              </p>
            </div>

            <div className="space-y-[var(--space-24)]">
              {ACADEMY_CONFIG.approach.facts.map((fact) => (
                <FactCounterRow key={fact.id} fact={fact} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
