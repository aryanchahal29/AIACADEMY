"use client";

import { ArrowUpRight, FolderGit2 } from "lucide-react";
import { ACADEMY_CONFIG } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";

export function ShowcaseSection() {
  const { showcase } = ACADEMY_CONFIG;

  return (
    <section id="showcase" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex items-center justify-between border-b border-[var(--surface-border)] pb-4">
          <span className="font-mono text-xs tracking-[0.2em] text-[var(--surface-muted)]">
            {showcase.sectionLabel}
          </span>
          <span className="rounded-full bg-[#D4FF3F] px-3 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#0B0B0C]">
            PLACEHOLDER SLOTS
          </span>
        </div>

        <div className="mb-14 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <TextReveal>
              <h2 className="font-serif text-[clamp(2.5rem,5vw,4.4rem)] leading-[0.96] tracking-[-0.03em] text-[var(--surface-fg)]">
                {showcase.headingLine1}{" "}
                <em className="italic">{showcase.headingLine2Italic}</em>
              </h2>
            </TextReveal>
          </div>
          <p className="text-sm leading-relaxed text-[var(--surface-muted)] sm:text-base lg:col-span-5">
            {showcase.subheading}
          </p>
        </div>

        {/* Asymmetric editorial grid (2+1 staggered showcase, NOT uniform 3 icon cards) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {showcase.items.map((item, idx) => {
            const spanClass =
              idx === 0
                ? "lg:col-span-7"
                : idx === 1
                ? "lg:col-span-5"
                : "lg:col-span-12";

            return (
              <article
                key={item.id}
                className={`${spanClass} flex flex-col justify-between rounded-[2rem] border border-dashed border-[var(--surface-border)] bg-[var(--surface-card)] p-7 sm:p-9`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-full bg-[#0B0B0C] px-3 py-1 font-mono text-[10px] tracking-wider text-[#F3EFE6]">
                        {item.courseLabel}
                      </span>
                      <span className="rounded-full bg-[#D4FF3F] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#0B0B0C]">
                        PLACEHOLDER
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--surface-muted)]">
                      <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.tag}
                    </span>
                  </div>

                  {/* Screenshot / Artifact Frame Placeholder */}
                  <div className="mt-6 flex min-h-[150px] items-center justify-between rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card-elevated)] p-5">
                    <div className="max-w-lg">
                      <h3 className="font-serif text-2xl tracking-tight text-[var(--surface-fg)] sm:text-3xl">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--surface-muted)]">
                        {item.description}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--surface-border)] text-[var(--surface-muted)] sm:flex"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>

                <blockquote className="mt-6 border-t border-[var(--surface-border)] pt-5">
                  <p className="font-serif text-xl italic text-[var(--surface-fg)]">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <footer className="mt-2 font-mono text-xs text-[var(--surface-muted)]">
                    {item.authorLabel}
                  </footer>
                </blockquote>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
