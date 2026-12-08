"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TextReveal } from "@/components/ui/TextReveal";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { useCanRender3D } from "@/lib/webglCapability";
import { trackEvent } from "@/lib/analytics";

const OrbitCanvas = dynamic(
  () => import("@/components/three/OrbitScene").then((m) => m.OrbitCanvas),
  { ssr: false }
);

interface FinalCtaSectionProps {
  onEnroll: (courseId: CourseId, source?: string) => void;
}

export function FinalCtaSection({ onEnroll }: FinalCtaSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const canRender3D = useCanRender3D();
  const isOpen = ACADEMY_CONFIG.cohort.isOpen;
  const verb = isOpen ? "Enroll" : ACADEMY_CONFIG.nav.waitlistLabel;

  return (
    <section
      id="final-cta"
      className="academy-enrollment-surface theme-dark youvo-section-last relative overflow-hidden text-[#F3EFE6]"
    >
      {/* Reuse "The Orbit" at dissolve = 1 (full lattice sphere + orbiting ring) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[var(--theme-blend-height)] bottom-0 flex items-center justify-center opacity-65"
      >
        {canRender3D ? (
          <OrbitCanvas
            staticDissolve={1}
            showSatellites={false}
            showBackgroundParticles={false}
            baseCameraZ={6.2}
            className="h-full w-full"
          />
        ) : (
          <Image
            src="/images/orbit-lattice-fallback.png"
            alt=""
            width={840}
            height={840}
            sizes="(max-width: 639px) 100vw, 440px"
            className="h-auto w-full max-w-[440px] object-contain"
          />
        )}
      </div>

      {/* Dimming scrim so headline, 08 — Enrollment pill, and copy remain crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[var(--theme-blend-height)] bottom-0 bg-[radial-gradient(ellipse_at_center,rgba(11,11,12,0.76)_18%,rgba(11,11,12,0.44)_52%,transparent_84%)]"
      />

      <div className="youvo-container relative z-10 text-center">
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
