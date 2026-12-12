"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { User, CheckCircle2, Play } from "lucide-react";
import { ACADEMY_CONFIG, IS_DRAFT_MODE } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";

export function InstructorSection() {
  const { instructor } = ACADEMY_CONFIG;
  const cardRef = useRef<HTMLDivElement | null>(null);
  const photoLayerRef = useRef<HTMLDivElement | null>(null);
  const grainLayerRef = useRef<HTMLDivElement | null>(null);
  const frameLayerRef = useRef<HTMLDivElement | null>(null);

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
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let hovering = false;

    const clearTransforms = () => {
      if (photoLayerRef.current) {
        photoLayerRef.current.style.transform = "";
        photoLayerRef.current.style.willChange = "";
      }
      if (grainLayerRef.current) {
        grainLayerRef.current.style.transform = "";
        grainLayerRef.current.style.willChange = "";
      }
      if (frameLayerRef.current) {
        frameLayerRef.current.style.transform = "";
        frameLayerRef.current.style.willChange = "";
      }
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      const settled =
        Math.abs(targetX - currentX) < 0.004 &&
        Math.abs(targetY - currentY) < 0.004;

      if (settled) {
        currentX = targetX;
        currentY = targetY;

        if (!hovering) {
          clearTransforms();
        } else {
          if (photoLayerRef.current) {
            photoLayerRef.current.style.transform = `translate3d(${(
              currentX * 4
            ).toFixed(2)}px, ${(currentY * 4).toFixed(2)}px, 0)`;
            photoLayerRef.current.style.willChange = "";
          }
          if (grainLayerRef.current) {
            grainLayerRef.current.style.transform = `translate3d(${(
              currentX * 6
            ).toFixed(2)}px, ${(currentY * 6).toFixed(2)}px, 0)`;
            grainLayerRef.current.style.willChange = "";
          }
          if (frameLayerRef.current) {
            frameLayerRef.current.style.transform = `translate3d(${(
              currentX * 8
            ).toFixed(2)}px, ${(currentY * 8).toFixed(2)}px, 0)`;
            frameLayerRef.current.style.willChange = "";
          }
        }

        active = false;
        rafId = 0;
        return;
      }

      // 3-layer depth parallax (max 8px, never rotated)
      if (photoLayerRef.current) {
        photoLayerRef.current.style.willChange = "transform";
        photoLayerRef.current.style.transform = `translate3d(${(
          currentX * 4
        ).toFixed(2)}px, ${(currentY * 4).toFixed(2)}px, 0)`;
      }
      if (grainLayerRef.current) {
        grainLayerRef.current.style.willChange = "transform";
        grainLayerRef.current.style.transform = `translate3d(${(
          currentX * 6
        ).toFixed(2)}px, ${(currentY * 6).toFixed(2)}px, 0)`;
      }
      if (frameLayerRef.current) {
        frameLayerRef.current.style.willChange = "transform";
        frameLayerRef.current.style.transform = `translate3d(${(
          currentX * 8
        ).toFixed(2)}px, ${(currentY * 8).toFixed(2)}px, 0)`;
      }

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
      targetX = Math.max(
        -1,
        Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2)
      );
      targetY = Math.max(
        -1,
        Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2)
      );
      hovering = true;
      startLoop();
    };

    const onPointerLeave = () => {
      hovering = false;
      targetX = 0;
      targetY = 0;
      startLoop();
    };

    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
      clearTransforms();
    };
  }, []);

  return (
    <section
      id="instructor"
      data-theme="light"
      className="theme-light youvo-section relative bg-[var(--surface-bg)]"
    >
      <div className="youvo-container">
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="youvo-mono text-[var(--surface-label)]">
            {instructor.sectionLabel}
          </span>
        </div>

        {/* 48px below label row -> 5/7 sticky two-column layout */}
        <div className="mt-[var(--space-48)] grid grid-cols-1 items-start gap-[var(--space-24)] lg:grid-cols-12">
          <div className="space-y-[var(--space-24)] lg:sticky lg:top-[120px] lg:col-span-5 lg:self-start">
            <div
              ref={cardRef}
              className={`relative flex w-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[#0B0B0C] text-[#F3EFE6] ${
                instructor.portraitImage
                  ? "aspect-[4/5]"
                  : "min-h-[260px] lg:min-h-[360px]"
              }`}
            >
              {instructor.portraitImage ? (
                <>
                  {/* Layer 1: Duotone photo (never rotated, inset -10px so 4px parallax never clips edges) */}
                  <div
                    ref={photoLayerRef}
                    className="pointer-events-none absolute inset-[-10px]"
                  >
                    <Image
                      src={instructor.portraitImage}
                      alt={instructor.portraitAlt}
                      fill
                      className="object-cover grayscale contrast-110"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[#F3EFE6]/10 mix-blend-soft-light"
                    />
                  </div>

                  {/* Layer 2: Film grain */}
                  <div
                    ref={grainLayerRef}
                    aria-hidden="true"
                    className="film-grain pointer-events-none absolute inset-[-10px] opacity-15"
                  />

                  {/* Layer 3: Outer frame accent */}
                  <div
                    ref={frameLayerRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[12px] rounded-[24px] border border-[#F3EFE6]/20"
                  >
                    <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-[#D4FF3F]" />
                  </div>
                </>
              ) : (
                <div className="relative flex w-full flex-1 flex-col gap-[var(--space-24)] p-[var(--space-24)] md:p-[40px]">
                  {/* Layer 1: Subtle tonal backdrop */}
                  <div
                    ref={photoLayerRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[-10px] bg-[radial-gradient(circle_at_50%_40%,rgba(243,239,230,0.06),transparent_68%)]"
                  />

                  {/* Layer 2: Film grain */}
                  <div
                    ref={grainLayerRef}
                    aria-hidden="true"
                    className="film-grain pointer-events-none absolute inset-[-10px] opacity-15"
                  />

                  {/* Layer 3: Framed portrait card content */}
                  <div
                    ref={frameLayerRef}
                    className="relative z-10 flex w-full flex-1 flex-col gap-[var(--space-24)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[15px] font-medium text-[#C9C5BA]">
                        Instructor
                      </span>
                      <span className="h-2 w-2 rounded-full bg-[#D4FF3F]" />
                    </div>

                    <div className="my-auto flex flex-col items-center text-center">
                      <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#F3EFE6]/20 bg-[#141418]">
                        <User
                          className="h-10 w-10 text-[#D4FF3F]"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-[var(--space-24)] font-serif text-[32px] tracking-[-0.015em] text-[#F3EFE6]">
                        {instructor.name}
                      </p>
                      {IS_DRAFT_MODE && (
                        <p className="mt-[var(--space-8)] max-w-xs font-mono text-[13px] leading-relaxed text-[#C9C5BA]">
                          Draft: add photo in public/images/ and set
                          portraitImage in src/config/academy.ts
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F3EFE6]/14 pt-[var(--space-16)] text-[15px] text-[#C9C5BA]">
                      <span>{ACADEMY_CONFIG.brand.fullName}</span>
                      <span>Live cohorts</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {instructor.introVideoUrl ? (
              <div className="aspect-video w-full overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)] bg-[#0B0B0C]">
                <iframe
                  src={instructor.introVideoUrl}
                  title="Instructor 60-second intro"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              IS_DRAFT_MODE && (
                <div className="flex items-center gap-[var(--space-12)] rounded-[var(--radius-panel)] border border-dashed border-[var(--surface-border)] bg-[var(--surface-card)] px-[var(--space-16)] py-[var(--space-12)] text-[15px] text-[#4A463F]">
                  <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Optional 60–90s intro video slot (set
                    instructor.introVideoUrl when ready)
                  </span>
                </div>
              )
            )}
          </div>

          <div className="flex flex-col justify-between gap-[var(--space-32)] lg:col-span-7">
            <div>
              <TextReveal>
                <h2 className="youvo-h2 text-[#2A2823]">{instructor.name}</h2>
              </TextReveal>
              <p className="mt-[var(--space-12)] text-[15px] font-medium text-[#4A463F]">
                {instructor.role}
              </p>

              <div className="youvo-prose mt-[var(--space-24)] space-y-[var(--space-16)]">
                {instructor.bioParagraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="text-[18px] leading-[1.6] text-[#2A2823]"
                  >
                    {para}
                  </p>
                ))}
              </div>

              <div className="mt-[var(--space-32)] border-t border-[var(--surface-border)] pt-[var(--space-24)]">
                <p className="text-[15px] font-semibold text-[#4A463F]">
                  Background
                </p>
                <ul className="mt-[var(--space-16)] space-y-[var(--space-12)]">
                  {instructor.credentials.map((cred) => (
                    <li
                      key={cred}
                      className="flex items-start gap-[var(--space-12)] text-[17px] leading-[1.6] text-[#2A2823]"
                    >
                      <CheckCircle2
                        className="mt-1.5 h-4 w-4 shrink-0 text-[#0B0B0C]"
                        aria-hidden="true"
                      />
                      <span>{cred}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <blockquote className="rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card)]/90 p-[var(--space-24)] transition-[transform,box-shadow] duration-200 motion-reduce:transition-none motion-reduce:transform-none [@media(hover:hover)]:motion-safe:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_18px_40px_rgba(11,11,12,0.06)] md:p-[40px]">
              <p className="font-serif text-[clamp(25px,3.2vw,32px)] leading-[1.25] italic tracking-[-0.015em] text-[#2A2823]">
                &ldquo;{instructor.quote}&rdquo;
              </p>
              <footer className="mt-[var(--space-16)] text-[15px] font-medium text-[#4A463F]">
                — {instructor.name}
              </footer>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
