"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, Code2, Users, Video } from "lucide-react";
import { ACADEMY_CONFIG, type MethodStep } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";

gsap.registerPlugin(ScrollTrigger);

function StepIcon({ name }: { name: MethodStep["iconName"] }) {
  const cls = "h-5 w-5";
  switch (name) {
    case "video":
      return <Video className={cls} aria-hidden="true" />;
    case "code":
      return <Code2 className={cls} aria-hidden="true" />;
    case "users":
      return <Users className={cls} aria-hidden="true" />;
    case "award":
      return <Award className={cls} aria-hidden="true" />;
  }
}

export function MethodSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const getScrollAmount = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 120);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(900, getScrollAmount() * 1.15)}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(
                4
              )})`;
            }
          },
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="method"
      ref={sectionRef}
      className="relative overflow-hidden border-y border-[var(--surface-border)] py-20 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="mb-8 flex items-center justify-between border-b border-[var(--surface-border)] pb-4">
          <span className="font-mono text-xs tracking-[0.2em] text-[var(--surface-muted)]">
            {ACADEMY_CONFIG.method.sectionLabel}
          </span>
          <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--surface-muted)]">
            01 → 04 LEARNING LOOP
          </span>
        </div>

        <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <TextReveal>
            <h2 className="font-serif text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.96] tracking-[-0.03em] text-[var(--surface-fg)]">
              {ACADEMY_CONFIG.method.headingLine1}{" "}
              <em className="italic">
                {ACADEMY_CONFIG.method.headingLine2Italic}
              </em>
            </h2>
          </TextReveal>

          <div className="max-w-sm">
            <p className="text-sm text-[var(--surface-muted)]">
              {ACADEMY_CONFIG.method.subheading}
            </p>
            {/* Desktop Horizontal Scroll Progress Bar */}
            <div className="mt-3 hidden h-1 w-full overflow-hidden rounded-full bg-[var(--surface-border)] lg:block">
              <div
                ref={progressBarRef}
                className="h-full origin-left scale-x-0 bg-[#0B0B0C]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Pinned Track on Desktop, Responsive Grid on Mobile */}
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:max-w-none lg:px-0">
        <div
          ref={trackRef}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:flex lg:w-max lg:flex-nowrap lg:gap-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-24"
        >
          {ACADEMY_CONFIG.method.steps.map((step, idx) => (
            <article
              key={step.number}
              className="flex flex-col justify-between rounded-[2rem] border border-[var(--surface-border)] bg-[var(--surface-card-elevated)] p-7 text-[#0B0B0C] lg:w-[440px] lg:shrink-0 lg:p-9"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#0B0B0C]/12 pb-5">
                  <span className="font-mono text-xs tracking-[0.18em] text-[#57534C]">
                    {step.number} — {step.tag}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B0B0C] text-[#D4FF3F]">
                    <StepIcon name={step.iconName} />
                  </span>
                </div>

                <h3 className="mt-8 font-serif text-4xl tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[#57534C] sm:text-base">
                  {step.description}
                </p>
              </div>

              <div className="mt-10 border-t border-[#0B0B0C]/12 pt-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#57534C]">
                    {step.artifactLabel}
                  </span>
                  <span className="rounded-full bg-[#D4FF3F] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#0B0B0C]">
                    STAGE 0{idx + 1}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-[#0B0B0C]">
                  {step.artifactDetail}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
