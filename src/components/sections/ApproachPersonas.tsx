"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Briefcase,
  Check,
  CodeXml,
  GraduationCap,
} from "lucide-react";
import type { CourseId } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { trackEvent } from "@/lib/analytics";

gsap.registerPlugin(ScrollTrigger);

export interface ApproachPersonaItem {
  id: string;
  number: string;
  courseId: CourseId;
  courseName: string;
  iconName: "graduation-cap" | "briefcase" | "code-xml";
  title: string;
  promise: string;
  outcomes: string[];
  ctaLabel: string;
  subnote: string | null;
}

export const APPROACH_PERSONAS_CONFIG = {
  headingStart: "Built for where you ",
  headingItalic: "start.",
  subheading: "Same live classes. Three starting points. Find yours.",
  personas: [
    {
      id: "students",
      number: "01",
      courseId: "essentials",
      courseName: "AI Essentials",
      iconName: "graduation-cap",
      title: "Students and freshers",
      promise: "Finish with projects you can show in an interview.",
      outcomes: [
        "Build a personal AI assistant as your capstone",
        "Use AI for study and research without copying blindly",
        "Check AI answers before you trust them",
        "Get a certificate anyone can verify, plus your project for your portfolio",
      ],
      ctaLabel: "Start with AI Essentials",
      subnote: null,
    },
    {
      id: "professionals",
      number: "02",
      courseId: "essentials",
      courseName: "AI Essentials",
      iconName: "briefcase",
      title: "Professionals and founders",
      promise: "Take the repetitive work off your plate.",
      outcomes: [
        "Automate email, documents and spreadsheets without code",
        "Write prompts your whole team can reuse",
        "Keep private data out of the wrong tools",
        "Pick the right model for each job",
      ],
      ctaLabel: "Start with AI Essentials",
      subnote: null,
    },
    {
      id: "developers",
      number: "03",
      courseId: "mastery",
      courseName: "AI Mastery",
      iconName: "code-xml",
      title: "Builders and developers",
      promise: "Ship AI features people can actually use.",
      outcomes: [
        "Build a chatbot that answers from your own documents",
        "Add agents with human approval for risky steps",
        "Measure quality with evaluations, not guesswork",
        "Deploy it and keep API costs under control",
      ],
      ctaLabel: "Start with AI Mastery",
      subnote: "No coding needed to start. I teach Python from zero.",
    },
  ] satisfies ApproachPersonaItem[],
};

const PERSONA_ICONS: Record<
  ApproachPersonaItem["iconName"],
  React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  "graduation-cap": GraduationCap,
  briefcase: Briefcase,
  "code-xml": CodeXml,
};

function usePersonaReveal<T extends HTMLElement>(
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

function useSpringTilt(
  cardRef: React.RefObject<HTMLElement | null>,
  sheenRef: React.RefObject<HTMLDivElement | null>
) {
  const springRef = useRef({
    rx: 0,
    ry: 0,
    vx: 0,
    vy: 0,
    zFactor: 0,
    vz: 0,
    targetX: 0,
    targetY: 0,
    hovering: false,
  });

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!fine || reduced) return;

    let rafId = 0;
    let active = false;

    const resetFlat = () => {
      card.style.transform = "";
      card.style.willChange = "";
    };

    const applyTransforms = (rawRx: number, rawRy: number, rawZ: number) => {
      const rx = Math.max(-5, Math.min(5, rawRx));
      const ry = Math.max(-5, Math.min(5, rawRy));
      const z = Math.max(0, Math.min(1, rawZ));
      const liftY = -4 * z;
      card.style.transform = `perspective(1200px) translate3d(0, ${liftY.toFixed(
        2
      )}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    };

    const tick = () => {
      const s = springRef.current;
      const stiffness = 0.14;
      const damping = 0.72;

      const tx = s.hovering ? s.targetX : 0;
      const ty = s.hovering ? s.targetY : 0;
      const tz = s.hovering ? 1 : 0;

      s.vx = (s.vx + (tx - s.rx) * stiffness) * damping;
      s.vy = (s.vy + (ty - s.ry) * stiffness) * damping;
      s.vz = (s.vz + (tz - s.zFactor) * 0.16) * 0.72;

      s.rx += s.vx;
      s.ry += s.vy;
      s.zFactor += s.vz;

      const settled =
        Math.abs(tx - s.rx) < 0.015 &&
        Math.abs(ty - s.ry) < 0.015 &&
        Math.abs(tz - s.zFactor) < 0.005 &&
        Math.abs(s.vx) < 0.015 &&
        Math.abs(s.vy) < 0.015 &&
        Math.abs(s.vz) < 0.005;

      if (settled) {
        s.rx = tx;
        s.ry = ty;
        s.vx = 0;
        s.vy = 0;
        s.zFactor = tz;
        s.vz = 0;
        if (s.hovering) {
          applyTransforms(tx, ty, tz);
          card.style.willChange = "";
        } else {
          resetFlat();
        }
        active = false;
        rafId = 0;
        return;
      }

      card.style.willChange = "transform";
      applyTransforms(s.rx, s.ry, s.zFactor);

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!active) {
        active = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const px = Math.max(
        0,
        Math.min(1, (e.clientX - rect.left) / rect.width)
      );
      const py = Math.max(
        0,
        Math.min(1, (e.clientY - rect.top) / rect.height)
      );

      springRef.current.targetY = Math.max(-5, Math.min(5, (px - 0.5) * 10));
      springRef.current.targetX = Math.max(-5, Math.min(5, -(py - 0.5) * 10));
      springRef.current.hovering = true;
      startLoop();

      if (sheenRef.current) {
        sheenRef.current.style.opacity = "1";
        sheenRef.current.style.background = `radial-gradient(520px circle at ${(
          px * 100
        ).toFixed(1)}% ${(py * 100).toFixed(
          1
        )}%, rgba(255, 255, 255, 0.45), transparent 68%)`;
      }
    };

    const onPointerLeave = () => {
      springRef.current.hovering = false;
      startLoop();
      if (sheenRef.current) {
        sheenRef.current.style.opacity = "0";
      }
    };

    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
      resetFlat();
    };
  }, [cardRef, sheenRef]);
}

function PersonaCard({
  persona,
  index,
  onSelect,
}: {
  persona: ApproachPersonaItem;
  index: number;
  onSelect: (persona: ApproachPersonaItem) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  usePersonaReveal(cardRef, { y: 40, delay: index * 0.07 });
  useSpringTilt(cardRef, sheenRef);

  const Icon = PERSONA_ICONS[persona.iconName];
  const isMastery = persona.courseId === "mastery";

  return (
    <article
      ref={cardRef}
      style={{
        transformStyle: "preserve-3d",
        backfaceVisibility: "hidden",
      }}
      className="relative flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-[#0B0B0C]/16 bg-[#FAF7F0] p-[var(--space-24)] text-[#2A2823] transition-shadow duration-200 motion-reduce:transition-none motion-reduce:transform-none [@media(hover:hover)]:hover:shadow-[0_20px_44px_rgba(11,11,12,0.08)] md:p-[40px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[var(--radius-card)]"
      >
        <div
          ref={sheenRef}
          className="absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 motion-reduce:transition-none"
        />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-[var(--space-12)]">
            <span className="type-number text-[#5B574E]">
              {persona.number}
            </span>
            <span
              className={`type-label rounded-full px-[var(--space-12)] py-[var(--space-4)] ${
                isMastery
                  ? "bg-[#D4FF3F] text-[#0B0B0C]"
                  : "bg-[#0B0B0C] text-[#F3EFE6]"
              }`}
            >
              {persona.courseName}
            </span>
          </div>

          <div className="mt-[var(--space-24)] flex h-12 w-12 items-center justify-center rounded-full bg-[#0B0B0C] text-[#D4FF3F]">
            <Icon className="h-5 w-5" aria-hidden={true} />
          </div>

          <h4 className="type-title-l mt-[var(--space-20)] text-[#0B0B0C]">
            {persona.title}
          </h4>
          <p className="type-body mt-[var(--space-12)] text-[#4A463F]">
            {persona.promise}
          </p>

          <ul className="mt-[var(--space-24)] space-y-[var(--space-12)] border-t border-[#0B0B0C]/14 pt-[var(--space-24)]">
            {persona.outcomes.map((outcome) => (
              <li
                key={outcome}
                className="type-body flex items-start gap-[var(--space-12)]"
              >
                <span className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#0B0B0C] text-[#F3EFE6]">
                  <Check className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
                <span className="text-[#2A2823]">{outcome}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-[var(--space-32)] border-t border-[#0B0B0C]/14 pt-[var(--space-20)]">
          <button
            type="button"
            onClick={() => onSelect(persona)}
            className="type-ui-strong group inline-flex cursor-pointer items-center gap-[var(--space-8)] text-left text-[#0B0B0C] underline-offset-4 hover:underline"
          >
            <span>{persona.ctaLabel}</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none [@media(hover:hover)]:motion-safe:group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
          {persona.subnote && (
            <p className="type-meta mt-[var(--space-8)] text-[#4A463F]">
              {persona.subnote}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

interface ApproachPersonasProps {
  onHighlightCourse?: (courseId: CourseId) => void;
}

export function ApproachPersonas({ onHighlightCourse }: ApproachPersonasProps) {
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handlePersonaSelect = (persona: ApproachPersonaItem) => {
    trackEvent("persona_cta_click", {
      personaId: persona.id,
      courseId: persona.courseId,
      courseName: persona.courseName,
      label: persona.ctaLabel,
    });
    scrollTo(`#course-card-${persona.courseId}`);
    onHighlightCourse?.(persona.courseId);
  };

  return (
    <div className="mt-[var(--space-64)]">
      <TextReveal>
        <h3 className="type-display-m text-[#0B0B0C]">
          {APPROACH_PERSONAS_CONFIG.headingStart}
          <em className="italic">{APPROACH_PERSONAS_CONFIG.headingItalic}</em>
        </h3>
      </TextReveal>
      <p className="type-lead mt-[var(--space-12)] text-[#4A463F]">
        {APPROACH_PERSONAS_CONFIG.subheading}
      </p>

      <div className="mt-[var(--space-32)] grid grid-cols-1 items-stretch gap-[var(--space-24)] lg:grid-cols-3">
        {APPROACH_PERSONAS_CONFIG.personas.map((persona, index) => (
          <PersonaCard
            key={persona.id}
            persona={persona}
            index={index}
            onSelect={handlePersonaSelect}
          />
        ))}
      </div>
    </div>
  );
}
