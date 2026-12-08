"use client";

import { ArrowRight, Play, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { ACADEMY_CONFIG } from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { CircularBadge } from "@/components/ui/CircularBadge";
import { HeroCenterpiece } from "@/components/three/HeroCenterpiece";

interface HeroSectionProps {
  onOpenIntro: () => void;
}

const TRUST_EMBLEMS = ["01", "02", "03", "04"];

export function HeroSection({ onOpenIntro }: HeroSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();

  const fadeUp = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section
      id="hero-section"
      className="relative overflow-hidden bg-[#0B0B0C] pt-28 pb-20 text-[#F3EFE6] sm:pt-32 sm:pb-24 lg:min-h-[96vh] lg:pt-36 lg:pb-28"
    >
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-7xl border-x border-[#F3EFE6]/[0.05] h-full"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6">
          <motion.div {...fadeUp(0.05)} className="mb-6 flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F3EFE6]/15 bg-[#141417] px-3.5 py-1 font-mono text-[11px] tracking-[0.18em] text-[#D4FF3F]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {ACADEMY_CONFIG.hero.eyebrow}
            </span>
          </motion.div>

          <motion.h1
            {...fadeUp(0.12)}
            className="font-serif text-[clamp(3.25rem,7.2vw,6.4rem)] leading-[0.94] tracking-[-0.03em] text-[#F3EFE6]"
          >
            <span className="block">{ACADEMY_CONFIG.hero.headlineLine1}</span>
            <span className="block">
              {ACADEMY_CONFIG.hero.headlineLine2Prefix}
              <em className="italic text-[#F3EFE6]">
                {ACADEMY_CONFIG.hero.headlineLine2Italic}
              </em>
            </span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.22)}
            className="mt-7 max-w-xl text-base leading-relaxed text-[#A8A298] sm:text-lg"
          >
            {ACADEMY_CONFIG.hero.subheadline}
          </motion.p>

          {/* Primary & Secondary CTAs */}
          <motion.div
            {...fadeUp(0.3)}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              onClick={() => scrollTo("#courses")}
              cursorLabel="Courses"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#D4FF3F] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#0B0B0C] transition-transform hover:scale-[1.02]"
            >
              <span>{ACADEMY_CONFIG.hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>

            <button
              type="button"
              onClick={onOpenIntro}
              data-cursor="Watch"
              className="inline-flex items-center gap-2.5 rounded-full border border-[#F3EFE6]/20 bg-transparent px-6 py-3.5 text-sm font-medium text-[#F3EFE6] transition-colors hover:border-[#D4FF3F]/60 hover:text-[#D4FF3F]"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-current/30">
                <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
              </span>
              <span>{ACADEMY_CONFIG.hero.secondaryCta}</span>
            </button>
          </motion.div>

          {/* Trust Line & Rotating Badge */}
          <motion.div
            {...fadeUp(0.38)}
            className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-[#F3EFE6]/12 pt-7"
          >
            <div className="flex items-center gap-3.5">
              {/* Minimal monochrome geometric emblem stack (placeholder for real cohort avatars) */}
              <div className="flex -space-x-2" aria-hidden="true">
                {TRUST_EMBLEMS.map((code, idx) => (
                  <span
                    key={code}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border border-[#0B0B0C] font-mono text-[10px] font-medium ${
                      idx === TRUST_EMBLEMS.length - 1
                        ? "bg-[#D4FF3F] text-[#0B0B0C]"
                        : "bg-[#1A1A1E] text-[#F3EFE6]/80"
                    }`}
                  >
                    {code}
                  </span>
                ))}
              </div>
              <div>
                <p className="text-sm font-medium text-[#F3EFE6]">
                  {ACADEMY_CONFIG.hero.trustLine}
                </p>
                <p className="font-mono text-[11px] tracking-wide text-[#A8A298]">
                  {ACADEMY_CONFIG.hero.trustSubnote}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <CircularBadge />
            </div>
          </motion.div>
        </div>

        {/* Right 3D Centerpiece Column */}
        <motion.div
          {...(prefersReducedMotion
            ? {}
            : {
                initial: { opacity: 0, scale: 0.96 },
                animate: { opacity: 1, scale: 1 },
                transition: { duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] },
              })}
          className="pb-10 md:pb-0 lg:col-span-6"
        >
          <HeroCenterpiece />
        </motion.div>
      </div>
    </section>
  );
}
