"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  ACADEMY_CONFIG,
  type CourseId,
  type FinalModelVariant,
} from "@/config/academy";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TextReveal } from "@/components/ui/TextReveal";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { Orbit } from "@/components/three/Orbit";
import { FinalDoorway } from "@/components/three/FinalDoorway";
import { DomeRimOverlay, FinalDome } from "@/components/three/FinalDome";
import { FinalField } from "@/components/three/FinalField";
import {
  OrbitViewSlot,
  useSharedWebGL,
} from "@/components/three/SharedWebGLRoot";
import { trackEvent } from "@/lib/analytics";

interface FinalCtaSectionProps {
  onEnroll: (courseId: CourseId, source?: string) => void;
}

export function FinalCtaSection({ onEnroll }: FinalCtaSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement | null>(null);
  const slotContainerRef = useRef<HTMLDivElement | null>(null);
  const contentContainerRef = useRef<HTMLDivElement | null>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const isOpen = ACADEMY_CONFIG.cohort.isOpen;
  const verb = isOpen ? "Enroll" : ACADEMY_CONFIG.nav.waitlistLabel;
  const finalModel: FinalModelVariant = ACADEMY_CONFIG.finalModel;
  const isField = finalModel === "field";
  const isDome = finalModel === "dome";
  const isDoorway = finalModel === "doorway";
  const isNeuralCore = finalModel === "neuralCore";
  const isNone = finalModel === "none";

  const { canRender3D, canvasReady, assets } = useSharedWebGL();
  const showLiveView = Boolean(
    canRender3D &&
      canvasReady &&
      assets.envMap &&
      assets.marbleColorMap &&
      assets.marbleBumpMap &&
      assets.shadowTex
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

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

  // Hard 56px text-safety fallback check for the Field bottom zone
  useEffect(() => {
    if (!isField) return;
    const sectionEl = sectionRef.current;
    const contentEl = contentContainerRef.current;
    const slotEl = slotContainerRef.current;
    if (!sectionEl || !contentEl || !slotEl) return;

    let rafId = 0;

    const checkSafety = () => {
      const sectionRect = sectionEl.getBoundingClientRect();
      const contentRect = contentEl.getBoundingClientRect();
      if (sectionRect.height <= 0 || contentRect.height <= 0) return;

      const cs = window.getComputedStyle(sectionEl);
      const gapPx = parseFloat(cs.getPropertyValue("--field-gap")) || 56;
      const paddingBottomPx = parseFloat(cs.paddingBottom);
      const naturalZoneH =
        Number.isFinite(paddingBottomPx) && paddingBottomPx > 0
          ? Math.max(0, paddingBottomPx - gapPx)
          : slotEl.getBoundingClientRect().height;

      const availableZoneH = Math.max(
        0,
        sectionRect.bottom - contentRect.bottom - 56
      );
      const nextHeight =
        availableZoneH + 1 < naturalZoneH
          ? `${Math.floor(availableZoneH)}px`
          : "var(--field-h)";

      if (slotEl.style.height !== nextHeight) {
        slotEl.style.height = nextHeight;
      }
    };

    const scheduleCheck = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(checkSafety);
    };

    checkSafety();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleCheck)
        : null;
    ro?.observe(sectionEl);
    ro?.observe(contentEl);
    ro?.observe(slotEl);

    window.addEventListener("resize", scheduleCheck, { passive: true });

    let cancelled = false;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) scheduleCheck();
      });
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", scheduleCheck);
      slotEl.style.height = "";
    };
  }, [isField]);

  return (
    <section
      id="final-cta"
      ref={sectionRef}
      data-theme="dark"
      style={
        isField
          ? { paddingBottom: "calc(var(--field-h) + var(--field-gap))" }
          : isDome
          ? { paddingBottom: "calc(var(--dome-h) + var(--dome-gap))" }
          : undefined
      }
      className={`academy-sheet-dark theme-dark youvo-section-last pt-[clamp(72px,8vw,112px)] text-[#F3EFE6] ${
        isField
          ? "[--field-gap:56px] [--field-h:clamp(140px,20vh,200px)] md:[--field-h:clamp(200px,26vh,300px)]"
          : isDome
          ? "[--dome-gap:40px] [--dome-h:120px] md:[--dome-gap:56px] md:[--dome-h:clamp(150px,15vw,240px)]"
          : ""
      }`}
    >
      {/* Solid Ink sheet surface & curved hairline at z-[4] (> #ivory-sheet z-[2], < Canvas z-[25]) */}
      <div aria-hidden="true" className="academy-sheet-dark-backdrop" />

      {/* Final CTA 3D scene: Field, Rising Dome, Doorway frame, or Neural Core sphere */}
      {!isNone && (
        <div
          ref={slotContainerRef}
          aria-hidden="true"
          style={
            isField
              ? { height: "var(--field-h)", overflow: "clip" }
              : isDome
              ? {
                  height: "calc(var(--dome-h) + var(--dome-gap))",
                  overflow: "clip",
                }
              : undefined
          }
          className={
            isField || isDome
              ? "pointer-events-none absolute inset-x-0 bottom-0 z-[5] flex items-end justify-center"
              : isDoorway
              ? "pointer-events-none absolute inset-0 z-[5] flex items-center justify-center overflow-hidden"
              : "pointer-events-none absolute inset-x-0 top-[var(--sheet-radius)] bottom-0 z-[5] flex items-center justify-center overflow-hidden"
          }
        >
          <OrbitViewSlot
            id="final-cta-orbit"
            className="h-full w-full"
            cameraType={isDome ? "orthographic" : "perspective"}
            baseCameraZ={isField ? 6.2 : isDome ? 4000 : isDoorway ? 10.5 : 5.8}
            ariaLabel={
              isField
                ? "Wide field of soft ivory dots gently swelling along the bottom horizon."
                : isDome
                ? "Polished ivory marble dome rising cleanly from the bottom horizon with a thin Volt rim curve."
                : isDoorway
                ? "Ivory marble doorway frame and ambient ivory particles surrounding the enrollment section."
                : "The Neural Core node network sphere assembling in the background."
            }
            fallbackSrc={
              isField
                ? isMobileViewport
                  ? "/images/final-field-fallback-mobile.png"
                  : "/images/final-field-fallback.png"
                : isDome
                ? isMobileViewport
                  ? "/images/final-dome-fallback-mobile.png"
                  : "/images/final-dome-fallback.png"
                : isDoorway
                ? isMobileViewport
                  ? "/images/final-doorway-fallback-mobile.png"
                  : "/images/final-doorway-fallback.png"
                : "/images/orbit-lattice-fallback.png"
            }
            fallbackWidth={
              isField
                ? isMobileViewport
                  ? 780
                  : 2880
                : isDome
                ? isMobileViewport
                  ? 1100
                  : 2880
                : isDoorway
                ? isMobileViewport
                  ? 780
                  : 1440
                : 840
            }
            fallbackHeight={
              isField
                ? isMobileViewport
                  ? 340
                  : 520
                : isDome
                ? isMobileViewport
                  ? 320
                  : 544
                : isDoorway
                ? isMobileViewport
                  ? 1200
                  : 640
                : 840
            }
            fallbackSizes={
              isField
                ? "100vw"
                : isDome
                ? isMobileViewport
                  ? "100vw"
                  : "1440px"
                : isDoorway
                ? isMobileViewport
                  ? "100vw"
                  : "1440px"
                : "(max-width: 639px) 100vw, 440px"
            }
            fallbackClassName={
              isField
                ? "h-full w-full object-fill"
                : isDome
                ? "h-full w-auto max-w-none object-bottom"
                : isDoorway
                ? "h-full w-full object-fill"
                : "h-auto w-full max-w-[440px] object-contain opacity-65"
            }
          >
            {({ isOnScreen }) =>
              isField ? (
                <FinalField
                  active={isOnScreen}
                  entered={hasEntered}
                  sectionRef={sectionRef}
                  zoneContainerRef={slotContainerRef}
                />
              ) : isDome ? (
                <FinalDome
                  active={isOnScreen}
                  entered={hasEntered}
                  zoneContainerRef={slotContainerRef}
                />
              ) : isDoorway ? (
                <FinalDoorway
                  active={isOnScreen}
                  entered={hasEntered}
                  baseCameraZ={10.5}
                  sectionRef={sectionRef}
                  contentContainerRef={contentContainerRef}
                  slotContainerRef={slotContainerRef}
                />
              ) : (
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
              )
            }
          </OrbitViewSlot>
        </div>
      )}

      {/* SVG Volt rim line rendered over WebGL canvas ONLY when live WebGL Rising Dome is active (fallback PNG already includes the rim line) */}
      {isDome && showLiveView && (
        <div
          aria-hidden="true"
          style={{
            height: "calc(var(--dome-h) + var(--dome-gap))",
            overflow: "clip",
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[26]"
        >
          <DomeRimOverlay
            entered={hasEntered}
            zoneContainerRef={slotContainerRef}
          />
        </div>
      )}

      {/* Radial dimming mask (only needed for Neural Core behind text; Field, Dome & Doorway never sit behind text) */}
      {isNeuralCore && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[var(--sheet-radius)] bottom-0 z-[26] bg-[radial-gradient(ellipse_at_center,rgba(11,11,12,0.86)_18%,rgba(11,11,12,0.56)_52%,rgba(11,11,12,0.22)_86%)]"
        />
      )}

      <div
        ref={contentContainerRef}
        className="youvo-container relative z-30 text-center"
      >
        <div className="mb-[var(--space-32)] flex justify-center sm:mb-[var(--space-48)]">
          <span className="type-label inline-block rounded-full border border-[#F3EFE6]/18 bg-[#0B0B0C] px-[var(--space-16)] py-[var(--space-8)] text-[#D4FF3F]">
            {ACADEMY_CONFIG.finalCta.eyebrow}
          </span>
        </div>

        <TextReveal>
          <h2 className="type-display-l mx-auto text-[#F3EFE6]">
            {ACADEMY_CONFIG.finalCta.headlineStart}
            <em className="italic">{ACADEMY_CONFIG.finalCta.headlineItalic}</em>
          </h2>
        </TextReveal>

        <p className="type-lead mx-auto mt-[var(--space-20)] text-[#C9C5BA]">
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
            className="type-ui-strong inline-flex items-center rounded-full bg-[#D4FF3F] px-[var(--space-32)] py-[var(--space-16)] text-[#0B0B0C]"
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
            className="type-ui-strong inline-flex items-center rounded-full border border-[#F3EFE6]/30 bg-[#0B0B0C]/90 px-[var(--space-32)] py-[var(--space-16)] text-[#F3EFE6]"
          >
            <span>{verb} — AI Mastery</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </MagneticButton>
        </div>

        <p className="type-meta-medium mt-[var(--space-24)] text-[#B5B1A6]">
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
              className="type-ui cursor-pointer text-[#F3EFE6] underline decoration-[#F3EFE6]/35 underline-offset-4 transition-colors hover:text-[#D4FF3F]"
            >
              {ACADEMY_CONFIG.cohort.freeIntroSession.label}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
