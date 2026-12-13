"use client";

import Image from "next/image";
import { ArrowUpRight, Layers } from "lucide-react";
import { ACADEMY_CONFIG, IS_DRAFT_MODE } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";

export function ShowcaseSection() {
  const { showcase } = ACADEMY_CONFIG;
  const hasRealStudents = showcase.studentWork.length > 0;

  if (!hasRealStudents && showcase.exampleProjects.length === 0 && !IS_DRAFT_MODE) {
    return null;
  }

  return (
    <section
      id="showcase"
      data-theme="light"
      className="theme-light youvo-section relative bg-[var(--surface-bg)]"
    >
      <div className="youvo-container">
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="type-label text-[#5B574E]">
            {hasRealStudents ? "06 — Student work" : showcase.sectionLabel}
          </span>
        </div>

        <div className="mt-[var(--space-48)]">
          <TextReveal>
            <h2 className="type-display-l text-[#0B0B0C]">
              {hasRealStudents ? (
                showcase.studentHeading === "Student work." ? (
                  <>
                    Student <em className="italic">work.</em>
                  </>
                ) : (
                  showcase.studentHeading
                )
              ) : showcase.exampleHeading === "What you'll build." ? (
                <>
                  What you&apos;ll <em className="italic">build.</em>
                </>
              ) : (
                showcase.exampleHeading
              )}
            </h2>
          </TextReveal>
          <p className="type-lead mt-[var(--space-20)] text-[#4A463F]">
            {hasRealStudents
              ? showcase.studentSubheading
              : showcase.exampleSubheading}
          </p>
        </div>

        <div className="mt-[var(--space-56)]">
          {hasRealStudents ? (
            <div className="grid grid-cols-1 items-stretch gap-[var(--space-24)] lg:grid-cols-12 lg:gap-[var(--space-32)]">
              {showcase.studentWork.map((item, idx) => {
                const spanClass =
                  idx === 0
                    ? "lg:col-span-7"
                    : idx === 1
                    ? "lg:col-span-5"
                    : "lg:col-span-12";

                return (
                  <article
                    key={item.id}
                    className={`${spanClass} flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card)]/90 p-[var(--space-24)] transition-[transform,box-shadow] duration-200 motion-reduce:transition-none motion-reduce:transform-none [@media(hover:hover)]:motion-safe:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_18px_40px_rgba(11,11,12,0.06)] md:p-[40px]`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-[var(--space-12)]">
                        <span className="type-label text-[#5B574E]">
                          {item.courseLabel}
                        </span>
                        {item.projectUrl && (
                          <a
                            href={item.projectUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            aria-label={`View ${item.title}`}
                            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--surface-border)] text-[#0B0B0C] transition-colors hover:bg-[#0B0B0C] hover:text-[#D4FF3F]"
                          >
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </a>
                        )}
                      </div>

                      {item.imagePath && (
                        <div className="relative mt-[var(--space-24)] aspect-[16/9] w-full overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)]">
                          <Image
                            src={item.imagePath}
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}

                      <h3 className="type-title-l mt-[var(--space-24)] text-[#0B0B0C]">
                        {item.title}
                      </h3>
                      <p className="type-body mt-[var(--space-16)] text-[#2A2823]">
                        {item.summary}
                      </p>
                    </div>

                    <blockquote className="mt-[var(--space-32)] border-t border-[var(--surface-border)] pt-[var(--space-24)]">
                      <p className="type-body text-[#2A2823]">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                      <footer className="type-meta-medium mt-[var(--space-8)] text-[#4A463F]">
                        {item.studentName} · {item.studentRole}
                      </footer>
                    </blockquote>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-[var(--space-24)] lg:grid-cols-12 lg:gap-[var(--space-32)]">
              {showcase.exampleProjects.map((project, idx) => {
                const spanClass =
                  showcase.exampleProjects.length % 2 === 1 &&
                  idx === showcase.exampleProjects.length - 1
                    ? "lg:col-span-12"
                    : "lg:col-span-6";

                return (
                  <article
                    key={project.id}
                    className={`${spanClass} flex h-full flex-col justify-between rounded-[var(--radius-card)] border border-[var(--surface-border)] bg-[var(--surface-card)]/90 p-[var(--space-24)] transition-[transform,box-shadow] duration-200 motion-reduce:transition-none motion-reduce:transform-none [@media(hover:hover)]:motion-safe:hover:-translate-y-1 [@media(hover:hover)]:hover:shadow-[0_18px_40px_rgba(11,11,12,0.06)] md:p-[40px]`}
                  >
                    <div>
                      <span className="type-label text-[#5B574E]">
                        {project.courseLabel}
                      </span>

                      <h3 className="type-title-l mt-[var(--space-24)] text-[#0B0B0C]">
                        {project.title}
                      </h3>

                      <dl className="mt-[var(--space-32)] space-y-[var(--space-16)] border-t border-[var(--surface-border)] pt-[var(--space-24)]">
                        <div>
                          <dt className="type-label text-[#0B0B0C]">
                            The problem
                          </dt>
                          <dd className="type-body mt-[var(--space-4)] text-[#2A2823]">
                            {project.problem}
                          </dd>
                        </div>
                        <div>
                          <dt className="type-label text-[#0B0B0C]">
                            The tools
                          </dt>
                          <dd className="type-body mt-[var(--space-4)] text-[#4A463F]">
                            {project.tools}
                          </dd>
                        </div>
                        <div>
                          <dt className="type-label text-[#0B0B0C]">
                            What you learn
                          </dt>
                          <dd className="type-body mt-[var(--space-4)] text-[#2A2823]">
                            {project.whatYouLearn}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-[var(--space-32)]">
                      {project.imagePath ? (
                        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[var(--radius-panel)] border border-[var(--surface-border)]">
                          <Image
                            src={project.imagePath}
                            alt={project.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="type-meta-medium flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-panel)] border border-[var(--surface-border)] bg-[var(--surface-card-elevated)] px-[var(--space-16)] py-[var(--space-16)] text-[#4A463F] sm:px-[var(--space-24)]">
                          <span className="type-label flex items-center gap-[var(--space-8)] text-[#2A2823]">
                            <Layers
                              className="h-4 w-4 text-[#0B0B0C]"
                              aria-hidden="true"
                            />
                            <span>Built live in cohort</span>
                          </span>
                          {IS_DRAFT_MODE && <span>{project.mediaSlotNote}</span>}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
