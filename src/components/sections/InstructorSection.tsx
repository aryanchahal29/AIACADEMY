"use client";

import Image from "next/image";
import { User, CheckCircle2, Play } from "lucide-react";
import { ACADEMY_CONFIG, IS_DRAFT_MODE } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";

export function InstructorSection() {
  const { instructor } = ACADEMY_CONFIG;

  return (
    <section
      id="instructor"
      className="theme-light youvo-section relative"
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
            <div className={`relative flex w-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[#0B0B0C] text-[#F3EFE6] ${instructor.portraitImage ? "aspect-[4/5]" : "min-h-[260px] lg:min-h-[360px]"}`}>
              {instructor.portraitImage ? (
                <>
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
                  <div
                    aria-hidden="true"
                    className="film-grain pointer-events-none absolute inset-0 opacity-15"
                  />
                </>
              ) : (
                <div className="relative flex w-full flex-1 flex-col gap-[var(--space-24)] p-[var(--space-24)] md:p-[40px]">
                  <div
                    aria-hidden="true"
                    className="film-grain pointer-events-none absolute inset-0 opacity-15"
                  />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="text-[15px] font-medium text-[#C9C5BA]">
                      Instructor
                    </span>
                    <span className="h-2 w-2 rounded-full bg-[#D4FF3F]" />
                  </div>

                  <div className="relative z-10 my-auto flex flex-col items-center text-center">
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
                        Draft: add photo in public/images/ and set portraitImage
                        in src/config/academy.ts
                      </p>
                    )}
                  </div>

                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#F3EFE6]/14 pt-[var(--space-16)] text-[15px] text-[#C9C5BA]">
                    <span>{ACADEMY_CONFIG.brand.fullName}</span>
                    <span>Live cohorts</span>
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

            <blockquote className="rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card)]/90 p-[var(--space-24)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(11,11,12,0.06)] md:p-[40px]">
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
