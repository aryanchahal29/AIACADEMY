"use client";

import { ArrowRight, Play } from "lucide-react";
import { ACADEMY_CONFIG, IS_DRAFT_MODE } from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { HeroCenterpiece } from "@/components/three/HeroCenterpiece";
import { trackEvent } from "@/lib/analytics";

interface HeroSectionProps {
  onOpenIntro: () => void;
  introReady?: boolean;
}

export function HeroSection({
  onOpenIntro,
  introReady = true,
}: HeroSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const hasUnfilledBracket = (val: string) => /\[[^\]]+\]/.test(val);
  const showCohortPill =
    IS_DRAFT_MODE || !hasUnfilledBracket(ACADEMY_CONFIG.hero.eyebrow);
  const showTrustRow =
    IS_DRAFT_MODE || !hasUnfilledBracket(ACADEMY_CONFIG.hero.trustRow);

  return (
    <section
      id="hero-section"
      data-theme="dark"
      className="theme-dark relative flex min-h-[100svh] items-center overflow-hidden bg-[#0B0B0C] pt-[calc(var(--nav-h)+32px)] pb-[var(--space-32)] text-[#F3EFE6] lg:pt-[calc(var(--nav-h)+56px)]"
    >
      <div className="youvo-container relative">
        <div className="grid grid-cols-1 items-center gap-[var(--space-16)] lg:grid-cols-12 lg:gap-[var(--space-24)]">
          {/* Left Editorial Column (z-30 sits cleanly above shared WebGL Canvas z-[25]) */}
          <div className="relative z-30 min-w-0 lg:col-span-5">
            {showCohortPill && (
              <div className="mb-[var(--space-24)] flex items-center">
                <span className="youvo-mono inline-flex items-center gap-[var(--space-8)] rounded-full border border-[#F3EFE6]/20 bg-[#141417]/90 px-[var(--space-16)] py-[var(--space-8)] text-[#D4FF3F]">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#D4FF3F]"
                  />
                  {ACADEMY_CONFIG.hero.eyebrow}
                </span>
              </div>
            )}

            <h1 className="font-serif text-[clamp(40px,5.15vw,84px)] leading-[1.02] tracking-[-0.015em] text-[#F3EFE6]">
              <span className="block">{ACADEMY_CONFIG.hero.headlineLine1}</span>
              <span className="block">
                {ACADEMY_CONFIG.hero.headlineLine2Prefix}
                <em className="italic text-[#F3EFE6]">
                  {ACADEMY_CONFIG.hero.headlineLine2Italic}
                </em>
              </span>
            </h1>

            <p className="youvo-prose mt-[var(--space-16)] text-[18px] leading-[1.6] text-[#C9C5BA]">
              {ACADEMY_CONFIG.hero.subheadline}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-[var(--space-20)] flex flex-wrap items-center gap-2 sm:gap-3">
              <MagneticButton
                onClick={() => {
                  trackEvent("cta_click", {
                    location: "hero",
                    label: ACADEMY_CONFIG.hero.primaryCta,
                  });
                  scrollTo("#courses");
                }}
                wipeVariant="ink"
                className="inline-flex min-h-12 items-center rounded-full bg-[#D4FF3F] px-4 py-3 text-[15px] font-semibold text-[#0B0B0C] xl:px-7"
              >
                <span>{ACADEMY_CONFIG.hero.primaryCta}</span>
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => {
                  trackEvent("intro_video_open", { location: "hero" });
                  onOpenIntro();
                }}
                className="group inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-[#F3EFE6]/25 bg-[#0B0B0C]/65 px-4 py-3 text-[15px] font-medium text-[#F3EFE6] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4FF3F] hover:text-[#D4FF3F] xl:px-6"
              >
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-current/30 transition-transform group-hover:scale-110">
                  <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                </span>
                <span>{ACADEMY_CONFIG.hero.secondaryCta}</span>
              </button>
            </div>

            {showTrustRow && (
              <p className="mt-[var(--space-24)] border-t border-[#F3EFE6]/14 pt-[var(--space-16)] text-[15px] font-medium text-[#F3EFE6]">
                {ACADEMY_CONFIG.hero.trustRow}
              </p>
            )}
          </div>

          {/* Right Hero 3D Stage */}
          <div className="min-w-0 lg:col-span-7">
            <HeroCenterpiece introReady={introReady} />
          </div>
        </div>
      </div>
    </section>
  );
}
