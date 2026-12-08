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

    const updateArc = (scrollProgress: number) => {
      // Card 0 sits completely flat at rest (scrollProgress <= 0.02)
      const vw = window.innerWidth;
      const center = vw / 2;
      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        if (scrollProgress <= 0.02 && idx === 0) {
          card.style.transform =
            "perspective(1200px) translateZ(0) rotateY(0deg) scale(1)";
          card.style.opacity = "1";
          return;
        }
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const norm = Math.max(
          -1,
          Math.min(1, (cardCenter - center) / (vw * 0.45))
        );
        const absN = Math.abs(norm);
        // Only off-center cards get ±6deg and scale 0.97; centered sits flat
        const isCentered = absN < 0.25;
        const rotY = isCentered ? 0 : -norm * 6;
        const scale = isCentered ? 1 : 1 - absN * 0.03;
        const opacity = isCentered ? 1 : 1 - absN * 0.16;

        card.style.transform = `perspective(1200px) translateZ(0) rotateY(${rotY.toFixed(
          2
        )}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
      });
    };

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const getScrollAmount = () =>
        Math.round(Math.max(0, track.scrollWidth - window.innerWidth + 72));

      updateArc(0);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        modifiers: {
          x: (x: string) => `${Math.round(parseFloat(x))}px`,
        },
        scrollTrigger: {
          trigger: section,
          start: "top 64px",
          end: () => `+=${Math.round(Math.max(760, getScrollAmount() * 1.05))}`,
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
            updateArc(self.progress);
          },
        },
      });

      return () => {
        tween.kill();
        cardRefs.current.forEach((card) => {
          if (card) {
            card.style.transform = "";
            card.style.opacity = "";
          }
        });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="method"
      ref={sectionRef}
      className="theme-light youvo-section relative overflow-hidden"
    >
      <div className="youvo-container">
        {/* Hairline label row -> 48px -> headline -> 20px -> sub -> progress line */}
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="youvo-mono text-[var(--surface-label)]">
            {ACADEMY_CONFIG.method.sectionLabel}
          </span>
        </div>

        <div className="mt-[var(--space-48)]">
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
            <span className="youvo-mono shrink-0 text-[#5B574E]">
              0{activeStep} / 0{ACADEMY_CONFIG.method.steps.length}
            </span>
          </div>
        </div>
      </div>

      {/* 56px below header/progress -> Horizontal cards (~560px wide, 32px gap, aligned left edge, faded right edge) */}
      <div className="mt-[var(--space-32)] motion-safe:lg:mt-[var(--space-56)] motion-safe:lg:[mask-image:linear-gradient(to_right,black_0%,black_95%,transparent_100%)]">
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
                className="flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card-elevated)]/95 p-[var(--space-24)] text-[#2A2823] transition-[translate,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(11,11,12,0.06)] md:p-[40px] motion-safe:lg:w-[560px] motion-safe:lg:shrink-0"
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
