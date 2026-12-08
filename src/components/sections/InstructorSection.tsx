"use client";

import Image from "next/image";
import { User, CheckCircle2 } from "lucide-react";
import { ACADEMY_CONFIG } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";

export function InstructorSection() {
  const { instructor } = ACADEMY_CONFIG;

  return (
    <section id="instructor" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex items-center justify-between border-b border-[var(--surface-border)] pb-4">
          <span className="font-mono text-xs tracking-[0.2em] text-[var(--surface-muted)]">
            {instructor.sectionLabel}
          </span>
          <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--surface-muted)]">
            {instructor.eyebrow}
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Portrait Frame */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-[var(--surface-border)] bg-[#0B0B0C] text-[#F3EFE6]">
              {instructor.portraitImage ? (
                <Image
                  src={instructor.portraitImage}
                  alt={instructor.portraitAlt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between p-7 sm:p-9">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#D4FF3F] px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#0B0B0C]">
                      PORTRAIT PLACEHOLDER
                    </span>
                    <span className="font-mono text-[11px] text-[#A8A298]">
                      4 : 5 RATIO
                    </span>
                  </div>

                  <div className="my-auto flex flex-col items-center text-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#F3EFE6]/20 bg-[#141418]">
                      <User
                        className="h-10 w-10 text-[#D4FF3F]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-6 font-serif text-3xl text-[#F3EFE6]">
                      {instructor.name}
                    </p>
                    <p className="mt-2 max-w-xs font-mono text-[11px] leading-relaxed text-[#A8A298]">
                      Drop your headshot inside{" "}
                      <code className="text-[#D4FF3F]">public/images/</code> and
                      set{" "}
                      <code className="text-[#D4FF3F]">portraitImage</code> in{" "}
                      <code className="text-[#D4FF3F]">
                        src/config/academy.ts
                      </code>
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F3EFE6]/12 pt-4 font-mono text-[10px] tracking-widest text-[#A8A298]">
                    <span>YOUVO AI ACADEMY</span>
                    <span>INSTRUCTOR</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bio, Credentials & Philosophy Quote */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-7">
            <div>
              <TextReveal>
                <h2 className="font-serif text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.98] tracking-[-0.03em] text-[var(--surface-fg)]">
                  {instructor.name}
                </h2>
              </TextReveal>
              <p className="mt-2 font-mono text-xs tracking-[0.14em] text-[var(--surface-muted)] uppercase">
                {instructor.role}
              </p>

              <p className="mt-6 text-base leading-relaxed text-[var(--surface-fg)]/90 sm:text-lg">
                {instructor.bio}
              </p>

              <div className="mt-8 border-t border-[var(--surface-border)] pt-6">
                <p className="font-mono text-[10px] tracking-[0.2em] text-[var(--surface-muted)] uppercase">
                  Background & Credentials [Placeholders]
                </p>
                <ul className="mt-4 space-y-3">
                  {instructor.credentials.map((cred) => (
                    <li
                      key={cred}
                      className="flex items-start gap-3 text-sm text-[var(--surface-fg)] sm:text-base"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0B0B0C]"
                        aria-hidden="true"
                      />
                      <span>{cred}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Philosophy Quote */}
            <blockquote className="rounded-[2rem] border border-[var(--surface-border)] bg-[var(--surface-card)] p-7 sm:p-9">
              <p className="font-serif text-2xl leading-[1.2] italic text-[var(--surface-fg)] sm:text-3xl">
                &ldquo;{instructor.quote}&rdquo;
              </p>
              <footer className="mt-4 font-mono text-[11px] tracking-[0.16em] text-[var(--surface-muted)] uppercase">
                — Teaching Philosophy
              </footer>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
