"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, Code2, Users, Video } from "lucide-react";
import {
  ACADEMY_CONFIG,
  resolveConfigCopy,
  type MethodStep,
} from "@/config/academy";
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

const SHADOW_CENTERED = "0 20px 44px rgba(11, 11, 12, 0.10)";

function interpolateCardShadow(focus: number): string {
  const f = Math.max(0, Math.min(1, focus));
  const y = 8 + f * 12;
  const blur = 20 + f * 24;
  const alpha = 0.04 + f * 0.06;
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
  const steps: readonly MethodStep[] = ACADEMY_CONFIG.method.steps;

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
        // At rest (start of track), Card 0 sits crisp at scale(1) with soft shadow
        if (idx === 0 && scrollProgress <= 0.005) {
          card.style.transform = "translateZ(0) scale(1)";
          card.style.opacity = "1";
          card.style.boxShadow = SHADOW_CENTERED;
          return;
        }

        // At end of track, final card settles at scale(1) with soft shadow
        if (idx === cardCount - 1 && scrollProgress >= 0.995) {
          card.style.transform = "translateZ(0) scale(1)";
          card.style.opacity = "1";
          card.style.boxShadow = SHADOW_CENTERED;
          return;
        }

        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const norm = Math.min(1, Math.abs(cardCenter - center) / (vw * 0.45));
        const factor = norm <= 0.25 ? 0 : (norm - 0.25) / 0.75;

        let scale = 1 - factor * 0.03; // down to 0.97 off-center
        let opacity = 1 - factor * 0.1; // down to 0.9 off-center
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
            ? "translateZ(0) scale(1)"
            : `translateZ(0) scale(${scale.toFixed(4)})`;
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
        const getScrollAmount = () => {
          const lastCard = cardRefs.current[cardRefs.current.length - 1];
          if (!lastCard) {
            return Math.round(Math.max(0, track.scrollWidth - track.clientWidth));
          }
          const unscaledTrackWidth = lastCard.offsetLeft + lastCard.offsetWidth;
          return Math.round(Math.max(0, unscaledTrackWidth - track.clientWidth));
        };

        updateDepth(0);

        const stepCount = ACADEMY_CONFIG.method.steps.length;
        const tweenRef: { current: gsap.core.Tween | null } = { current: null };
        tweenRef.current = gsap.to(track, {
          x: () => -getScrollAmount(),
          ease: "none",
          modifiers: {
            x: (x: string) => `${Math.round(parseFloat(x)) || 0}px`,
          },
          onUpdate: () => {
            if (tweenRef.current) {
              updateDepth(tweenRef.current.progress());
            }
          },
          scrollTrigger: {
            trigger: section,
            start: "top 64px",
            end: () =>
              `+=${Math.round(Math.max(760, getScrollAmount() * 1.05))}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              updateDepth(self.progress);
            },
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(
                  4
                )})`;
              }
              const nextStep = Math.min(
                stepCount,
                Math.max(1, Math.round(self.progress * (stepCount - 1)) + 1)
              );
              setActiveStep(nextStep);
            },
          },
        });

        return () => {
          tweenRef.current?.kill();
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = "";
          }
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
      className="theme-light youvo-section relative z-[1] overflow-x-clip bg-[var(--surface-bg)] motion-safe:lg:[@media(max-height:820px)]:pt-[var(--space-64)]"
    >
      <div className="youvo-container">
        {/* Hairline label row -> 48px -> headline -> 20px -> sub -> progress line */}
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="type-label text-[var(--surface-label)]">
            {ACADEMY_CONFIG.method.sectionLabel}
          </span>
        </div>

        <div className="mt-[var(--space-48)] motion-safe:lg:[@media(max-height:820px)]:mt-[var(--space-32)]">
          <TextReveal>
            <h2 className="type-display-l text-[#2A2823]">
              {ACADEMY_CONFIG.method.headingLine1}{" "}
              <em className="italic">
                {ACADEMY_CONFIG.method.headingLine2Italic}
              </em>
            </h2>
          </TextReveal>
          <p className="type-lead mt-[var(--space-20)] text-[#4A463F]">
            {ACADEMY_CONFIG.method.subheading}
          </p>

          {/* Progress line spanning container width directly under sub text with 01 / 04 counter at right end */}
          <div className="mt-[var(--space-24)] hidden items-center gap-[var(--space-16)] motion-safe:lg:flex">
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#0B0B0C]/20">
              <div
                ref={progressBarRef}
                className="h-full origin-left scale-x-0 bg-[#0B0B0C]"
              />
            </div>
            <span className="type-number shrink-0 text-[#5B574E]">
              0{activeStep} / 0{steps.length}
            </span>
          </div>
        </div>
      </div>

      {/* Cards track: mobile scroll-snap, tablet 2-col grid (and desktop reduced-motion), desktop pinned horizontal flex */}
      <div className="mt-[var(--space-32)] flow-root motion-safe:lg:mt-[var(--space-40)] motion-safe:lg:[@media(max-height:820px)]:mt-[var(--space-24)]">
        <div className="youvo-container max-md:max-w-none! max-md:px-0!">
          <div
            ref={trackRef}
            className="-my-[24px] flex snap-x snap-mandatory items-stretch gap-[clamp(10px,calc(15vw-var(--container-px)-24px),28px)] overflow-x-auto px-[var(--container-px)] py-[24px] scroll-px-[var(--container-px)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden after:w-[max(0px,calc(var(--container-px)-12px))] after:shrink-0 after:content-[''] md:grid md:auto-rows-fr md:grid-cols-2 md:items-stretch md:gap-[28px] md:overflow-visible md:px-0 md:scroll-px-0 md:snap-none md:after:hidden motion-safe:lg:flex motion-safe:lg:w-full motion-safe:lg:flex-nowrap motion-safe:lg:items-stretch motion-safe:lg:gap-[28px] motion-safe:lg:overflow-visible"
          >
            {steps.map((step, idx) => {
              const description = resolveConfigCopy(
                step.description,
                step.descriptionFallback
              );
              const detail = resolveConfigCopy(step.detail, step.detailFallback);

              return (
                <article
                  key={step.number}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  style={{
                    backfaceVisibility: "hidden",
                    transformOrigin: "center top",
                  }}
                  className="origin-top flex h-auto w-[85vw] shrink-0 snap-start flex-col justify-between rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card-elevated)]/95 p-[var(--space-24)] text-[#2A2823] transition-shadow duration-200 motion-safe:lg:transition-none motion-reduce:transition-none motion-reduce:transform-none [@media(hover:hover)]:hover:shadow-[0_18px_40px_rgba(11,11,12,0.06)] md:w-auto md:shrink md:snap-align-none md:p-[40px] motion-safe:lg:w-[clamp(320px,calc((100%-56px)/2.4),540px)] motion-safe:lg:shrink-0"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-[#0B0B0C]/14 pb-[var(--space-16)]">
                      <span className="type-label text-[#5B574E]">
                        {step.label}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0B0B0C] text-[#D4FF3F]">
                        <StepIcon name={step.iconName} />
                      </span>
                    </div>

                    <h3 className="type-title-l mt-[var(--space-24)] text-[#0B0B0C]">
                      {step.title}
                    </h3>
                    {description ? (
                      <p className="type-body mt-[var(--space-16)] text-[#4A463F]">
                        {description}
                      </p>
                    ) : null}
                  </div>

                  {detail ? (
                    <div className="mt-[var(--space-32)] border-t border-[#0B0B0C]/14 pt-[var(--space-24)]">
                      <p className="type-meta-medium text-[#2A2823]">
                        {detail}
                      </p>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
