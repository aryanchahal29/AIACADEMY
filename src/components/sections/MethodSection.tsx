"use client";

import { useEffect, useRef, useState } from "react";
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

const SHADOW_CENTERED = "0 24px 56px rgba(11, 11, 12, 0.12)";

function interpolateCardShadow(focus: number): string {
  const f = Math.max(0, Math.min(1, focus));
  const y = 8 + f * 16;
  const blur = 20 + f * 36;
  const alpha = 0.04 + f * 0.08;
  return `0 ${y.toFixed(1)}px ${blur.toFixed(1)}px rgba(11, 11, 12, ${alpha.toFixed(
    3
  )})`;
}

export function MethodSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const updateDepth = (scrollProgress: number) => {
      const vw = window.innerWidth;
      const center = vw / 2;
      const cardCount = cardRefs.current.length;

      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        // At rest (start of track), Card 0 sits completely flat with zero transform for sharp text
        if (idx === 0 && scrollProgress <= 0.005) {
          card.style.transform = "";
          card.style.opacity = "1";
          card.style.boxShadow = SHADOW_CENTERED;
          return;
        }

        // At end of track, final card settles flat & crisp in its focused state
        if (idx === cardCount - 1 && scrollProgress >= 0.995) {
          card.style.transform = "";
          card.style.opacity = "1";
          card.style.boxShadow = SHADOW_CENTERED;
          return;
        }

        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const norm = Math.min(1, Math.abs(cardCenter - center) / (vw * 0.45));
        const factor = norm <= 0.25 ? 0 : (norm - 0.25) / 0.75;

        let scale = 1 - factor * 0.04; // down to 0.96 off-center
        let opacity = 1 - factor * 0.25; // down to 0.75 off-center
        let shadowFocus = 1 - factor;

        // Smoothly blend Card 0 at start (0.005 -> 0.08) without an abrupt jump
        if (idx === 0 && scrollProgress < 0.08) {
          const u = Math.max(0, Math.min(1, (scrollProgress - 0.005) / 0.075));
          const blend = u * u * (3 - 2 * u);
          scale = 1 + (scale - 1) * blend;
          opacity = 1 + (opacity - 1) * blend;
          shadowFocus = 1 + (shadowFocus - 1) * blend;
        }

        // Smoothly blend final card at end (0.92 -> 0.995) into centered resting state
        if (idx === cardCount - 1 && scrollProgress > 0.92) {
          const u = Math.max(0, Math.min(1, (0.995 - scrollProgress) / 0.075));
          const blend = u * u * (3 - 2 * u);
          scale = 1 + (scale - 1) * blend;
          opacity = 1 + (opacity - 1) * blend;
          shadowFocus = 1 + (shadowFocus - 1) * blend;
        }

        card.style.transform =
          shadowFocus >= 0.999 && Math.abs(scale - 1) < 0.0002
            ? ""
            : `scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.boxShadow =
          shadowFocus >= 0.999
            ? SHADOW_CENTERED
            : interpolateCardShadow(shadowFocus);
      });
    };

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const getScrollAmount = () =>
          Math.round(Math.max(0, track.scrollWidth - window.innerWidth));

        updateDepth(0);

        const tween = gsap.to(track, {
          x: () => -getScrollAmount(),
          ease: "none",
          modifiers: {
            x: (x: string) => `${Math.round(parseFloat(x))}px`,
          },
          scrollTrigger: {
            trigger: section,
            start: "top 64px",
            end: () =>
              `+=${Math.round(Math.max(760, getScrollAmount() * 1.05))}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(
                  4
                )})`;
              }
              const nextStep = Math.min(
                4,
                Math.max(1, Math.round(self.progress * 3) + 1)
              );
              setActiveStep(nextStep);
              updateDepth(self.progress);
            },
          },
        });

        return () => {
          tween.kill();
          cardRefs.current.forEach((card) => {
            if (card) {
              card.style.transform = "";
              card.style.opacity = "";
              card.style.boxShadow = "";
            }
          });
        };
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="method"
      ref={sectionRef}
      data-theme="light"
      className="theme-light youvo-section relative overflow-hidden bg-[var(--surface-bg)] motion-safe:lg:[@media(max-height:820px)]:pt-[var(--space-64)]"
    >
      <div className="youvo-container">
        {/* Hairline label row -> 48px -> headline -> 20px -> sub -> progress line */}
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="youvo-mono text-[var(--surface-label)]">
            {ACADEMY_CONFIG.method.sectionLabel}
          </span>
        </div>

        <div className="mt-[var(--space-48)] motion-safe:lg:[@media(max-height:820px)]:mt-[var(--space-32)]">
          <TextReveal>
            <h2 className="youvo-h2 text-[#2A2823]">
              {ACADEMY_CONFIG.method.headingLine1}{" "}
              <em className="italic">
                {ACADEMY_CONFIG.method.headingLine2Italic}
              </em>
            </h2>
          </TextReveal>
          <p className="youvo-prose mt-[var(--space-20)] text-[18px] leading-[1.6] text-[#4A463F]">
            {ACADEMY_CONFIG.method.subheading}
          </p>

          {/* Progress line spanning container width directly under sub text with 02 / 04 counter at right end */}
          <div className="mt-[var(--space-24)] hidden items-center gap-[var(--space-16)] motion-safe:lg:flex">
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-[var(--surface-border)]">
              <div
                ref={progressBarRef}
                className="h-full origin-left scale-x-0 bg-[#0B0B0C]"
              />
            </div>
            <span className="youvo-mono shrink-0 text-[#5B574E] tabular-nums">
              0{activeStep} / 0{ACADEMY_CONFIG.method.steps.length}
            </span>
          </div>
        </div>
      </div>

      {/* Horizontal cards (~560px wide, 32px gap, aligned left edge, faded right edge) */}
      <div className="mt-[var(--space-32)] motion-safe:lg:mt-[var(--space-40)] motion-safe:lg:[@media(max-height:820px)]:mt-[var(--space-24)] motion-safe:lg:[mask-image:linear-gradient(to_right,black_0%,black_95%,transparent_100%)]">
        <div className="youvo-container motion-safe:lg:max-w-none motion-safe:lg:px-0">
          <div
            ref={trackRef}
            className="grid grid-cols-1 items-stretch gap-[var(--space-24)] md:grid-cols-2 motion-safe:lg:flex motion-safe:lg:w-max motion-safe:lg:flex-nowrap motion-safe:lg:gap-[var(--space-32)] motion-safe:lg:pl-[max(var(--container-px),calc((100vw-var(--container-max))/2+var(--container-px)))] motion-safe:lg:pr-[var(--container-px)]"
          >
            {ACADEMY_CONFIG.method.steps.map((step, idx) => (
              <article
                key={step.number}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{ backfaceVisibility: "hidden" }}
                className="flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card-elevated)]/95 p-[var(--space-24)] text-[#2A2823] transition-[translate,box-shadow] duration-200 motion-reduce:transition-none motion-reduce:transform-none [@media(hover:hover)]:motion-safe:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_18px_40px_rgba(11,11,12,0.06)] md:p-[40px] motion-safe:lg:w-[560px] motion-safe:lg:shrink-0"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#0B0B0C]/14 pb-[var(--space-16)]">
                    <span className="youvo-mono text-[#5B574E]">
                      {step.label}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B0B0C] text-[#D4FF3F]">
                      <StepIcon name={step.iconName} />
                    </span>
                  </div>

                  <h3 className="youvo-h3-serif mt-[var(--space-24)] text-[#0B0B0C]">
                    {step.title}
                  </h3>
                  <p className="mt-[var(--space-16)] text-[17px] leading-[1.6] text-[#4A463F]">
                    {step.description}
                  </p>
                </div>

                <div className="mt-[var(--space-32)] border-t border-[#0B0B0C]/14 pt-[var(--space-24)]">
                  <p className="text-[15px] font-medium text-[#2A2823]">
                    {step.detail}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
