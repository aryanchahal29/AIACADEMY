"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TextReveal } from "@/components/ui/TextReveal";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { Orbit } from "@/components/three/Orbit";
import { OrbitViewSlot } from "@/components/three/SharedWebGLRoot";
import { trackEvent } from "@/lib/analytics";

interface FinalCtaSectionProps {
  onEnroll: (courseId: CourseId, source?: string) => void;
}

export function FinalCtaSection({ onEnroll }: FinalCtaSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasEntered, setHasEntered] = useState(false);

  const isOpen = ACADEMY_CONFIG.cohort.isOpen;
  const verb = isOpen ? "Enroll" : ACADEMY_CONFIG.nav.waitlistLabel;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => setHasEntered(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);

    return () => io.disconnect();
  }, []);

  return (
    <section
      id="final-cta"
      ref={sectionRef}
      data-theme="dark"
      className="academy-sheet-dark theme-dark youvo-section-last pt-[clamp(72px,8vw,112px)] text-[#F3EFE6]"
    >
      {/* Solid Ink sheet surface & curved hairline at z-[4] (> #ivory-sheet z-[2], < Canvas z-[25]) */}
      <div aria-hidden="true" className="academy-sheet-dark-backdrop" />

      {/* Reuse "The Orbit" at dissolve = 1 via the shared WebGL View, assembling on enter (~1.2s) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[var(--sheet-radius)] bottom-0 z-[5] flex items-center justify-center overflow-hidden"
      >
        <OrbitViewSlot
          id="final-cta-orbit"
          className="h-full w-full"
          baseCameraZ={5.8}
          ariaLabel="The Neural Core node network sphere assembling in the background."
          fallbackSrc="/images/orbit-lattice-fallback.png"
          fallbackWidth={840}
          fallbackHeight={840}
          fallbackSizes="(max-width: 639px) 100vw, 440px"
          fallbackClassName="h-auto w-full max-w-[440px] object-contain opacity-65"
        >
          {({ isOnScreen }) => (
            <Orbit
              dissolve={1}
              theme="dark"
              showSatellites={false}
              showBackgroundParticles={false}
              assembleOnEnter
              entered={hasEntered}
              autoRotateSpeed={0.05}
              baseCameraZ={5.8}
              aspectThreshold={1.2}
              active={isOnScreen}
            />
          )}
        </OrbitViewSlot>
      </div>

      {/* Radial dimming mask (z-[26] > Canvas z-[25]) so headline, pill, and paragraph stay readable */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[var(--sheet-radius)] bottom-0 z-[26] bg-[radial-gradient(ellipse_at_center,rgba(11,11,12,0.86)_18%,rgba(11,11,12,0.56)_52%,rgba(11,11,12,0.22)_86%)]"
      />

      <div className="youvo-container relative z-30 text-center">
        <div className="mb-[var(--space-32)] flex justify-center sm:mb-[var(--space-48)]">
          <span className="youvo-mono inline-block rounded-full border border-[#F3EFE6]/18 bg-[#0B0B0C] px-[var(--space-16)] py-[var(--space-8)] text-[#D4FF3F]">
            {ACADEMY_CONFIG.finalCta.eyebrow}
          </span>
        </div>

        <TextReveal>
          <h2 className="font-serif text-[clamp(48px,9vw,124px)] leading-none tracking-[-0.015em] text-[#F3EFE6]">
            {ACADEMY_CONFIG.finalCta.headlineStart}
            <em className="italic">{ACADEMY_CONFIG.finalCta.headlineItalic}</em>
          </h2>
        </TextReveal>

        <p className="youvo-prose mx-auto mt-[var(--space-20)] text-[18px] leading-[1.6] text-[#C9C5BA]">
          {ACADEMY_CONFIG.finalCta.subline}
        </p>

        <div className="mt-[var(--space-56)] flex flex-wrap items-center justify-center gap-[var(--space-16)]">
          <MagneticButton
            onClick={() => {
              trackEvent("cta_click", {
                location: "final_cta",
                courseId: "essentials",
                label: verb,
              });
              onEnroll("essentials", "final_cta");
            }}
            wipeVariant="ink"
            className="inline-flex items-center rounded-full bg-[#D4FF3F] px-[var(--space-32)] py-[var(--space-16)] text-[15px] font-semibold text-[#0B0B0C]"
          >
            <span>{verb} — AI Essentials</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </MagneticButton>

          <MagneticButton
            onClick={() => {
              trackEvent("cta_click", {
                location: "final_cta",
                courseId: "mastery",
                label: verb,
              });
              onEnroll("mastery", "final_cta");
            }}
            wipeVariant="volt"
            className="inline-flex items-center rounded-full border border-[#F3EFE6]/30 bg-[#0B0B0C]/90 px-[var(--space-32)] py-[var(--space-16)] text-[15px] font-semibold text-[#F3EFE6]"
          >
            <span>{verb} — AI Mastery</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </MagneticButton>
        </div>

        <p className="mt-[var(--space-24)] text-[15px] font-medium text-[#B5B1A6]">
          {ACADEMY_CONFIG.finalCta.reassurance}
        </p>

        {ACADEMY_CONFIG.cohort.freeIntroSession.enabled && (
          <div className="mt-[var(--space-16)]">
            <a
              href={ACADEMY_CONFIG.cohort.freeIntroSession.href}
              onClick={(e) => {
                e.preventDefault();
                trackEvent("cta_click", {
                  location: "final_cta_secondary",
                  label: ACADEMY_CONFIG.cohort.freeIntroSession.label,
                });
                scrollTo(ACADEMY_CONFIG.cohort.freeIntroSession.href);
              }}
              className="cursor-pointer text-[15px] font-medium text-[#F3EFE6] underline decoration-[#F3EFE6]/35 underline-offset-4 transition-colors hover:text-[#D4FF3F]"
            >
              {ACADEMY_CONFIG.cohort.freeIntroSession.label}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
