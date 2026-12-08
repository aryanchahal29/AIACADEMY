"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus, Minus, ArrowRight } from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";

interface CurriculumSectionProps {
  onEnroll: (courseId: CourseId) => void;
}

export function CurriculumSection({ onEnroll }: CurriculumSectionProps) {
  const [activeTrack, setActiveTrack] = useState<CourseId>("essentials");
  const [openModuleId, setOpenModuleId] = useState<string>(
    ACADEMY_CONFIG.curriculum.tracks.essentials[0].id
  );
  const prefersReducedMotion = useReducedMotion();

  const modules = ACADEMY_CONFIG.curriculum.tracks[activeTrack];

  const handleTrackSwitch = (track: CourseId) => {
    setActiveTrack(track);
    setOpenModuleId(ACADEMY_CONFIG.curriculum.tracks[track][0].id);
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    current: CourseId
  ) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      handleTrackSwitch(current === "essentials" ? "mastery" : "essentials");
    }
  };

  return (
    <section id="curriculum" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex items-center justify-between border-b border-[var(--surface-border)] pb-4">
          <span className="font-mono text-xs tracking-[0.2em] text-[var(--surface-muted)]">
            {ACADEMY_CONFIG.curriculum.sectionLabel}
          </span>
          <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--surface-muted)]">
            SYLLABUS BREAKDOWN
          </span>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Sticky Header + Track Tabs */}
          <div className="lg:col-span-5">
            <TextReveal>
              <h2 className="font-serif text-[clamp(2.4rem,4.8vw,4rem)] leading-[0.98] tracking-[-0.03em] text-[var(--surface-fg)]">
                {ACADEMY_CONFIG.curriculum.heading}
              </h2>
            </TextReveal>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--surface-muted)] sm:text-base">
              {ACADEMY_CONFIG.curriculum.subheading}
            </p>

            {/* Accessible Tab Switcher */}
            <div
              role="tablist"
              aria-label="Course curriculum tracks"
              className="mt-8 inline-flex rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] p-1.5"
            >
              {(
                [
                  { id: "essentials", label: "01 — AI Essentials" },
                  { id: "mastery", label: "02 — AI Mastery" },
                ] as const
              ).map((tab) => {
                const isSelected = activeTrack === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isSelected}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => handleTrackSwitch(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, tab.id)}
                    className={`relative rounded-full px-5 py-2.5 font-mono text-xs font-medium tracking-wider transition-colors ${
                      isSelected
                        ? "text-[#F3EFE6]"
                        : "text-[var(--surface-fg)] hover:opacity-75"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="curriculumTabIndicator"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 360, damping: 30 }
                        }
                        className="absolute inset-0 rounded-full bg-[#0B0B0C]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 hidden lg:block">
              <button
                type="button"
                onClick={() => onEnroll(activeTrack)}
                className="inline-flex items-center gap-2 rounded-full border border-[#0B0B0C] bg-transparent px-5 py-2.5 text-sm font-medium text-[var(--surface-fg)] transition-colors hover:bg-[#0B0B0C] hover:text-[#F3EFE6]"
              >
                <span>
                  {activeTrack === "essentials"
                    ? "Reserve seat in AI Essentials"
                    : "Reserve seat in AI Mastery"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Animated Accordion Modules */}
          <div
            role="tabpanel"
            id={`panel-${activeTrack}`}
            aria-labelledby={`tab-${activeTrack}`}
            className="lg:col-span-7"
          >
            <div className="divide-y divide-[var(--surface-border)] border-y border-[var(--surface-border)]">
              {modules.map((mod) => {
                const isOpen = openModuleId === mod.id;
                const buttonId = `accordion-btn-${mod.id}`;
                const regionId = `accordion-panel-${mod.id}`;

                return (
                  <div key={mod.id} className="py-1">
                    <h3 className="m-0">
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={regionId}
                        onClick={() =>
                          setOpenModuleId(isOpen ? "" : mod.id)
                        }
                        className="flex w-full items-start justify-between gap-4 py-5 text-left transition-opacity hover:opacity-80"
                      >
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-5">
                          <span className="shrink-0 font-mono text-[11px] tracking-[0.18em] text-[var(--surface-muted)]">
                            {mod.week}
                          </span>
                          <span className="font-serif text-2xl tracking-tight text-[var(--surface-fg)] sm:text-[1.75rem]">
                            {mod.title}
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isOpen
                              ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#D4FF3F]"
                              : "border-[var(--surface-border)] text-[var(--surface-fg)]"
                          }`}
                        >
                          {isOpen ? (
                            <Minus className="h-3.5 w-3.5" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={regionId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { height: 0, opacity: 0 }
                          }
                          animate={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { height: "auto", opacity: 1 }
                          }
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { height: 0, opacity: 0 }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.3,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="pb-6 pl-0 sm:pl-[6.2rem]">
                            <p className="text-sm leading-relaxed text-[var(--surface-muted)] sm:text-base">
                              {mod.summary}
                            </p>

                            <ul className="mt-4 space-y-1.5">
                              {mod.topics.map((topic) => (
                                <li
                                  key={topic}
                                  className="flex items-center gap-2.5 text-sm text-[var(--surface-fg)]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="h-1 w-1 rounded-full bg-[#0B0B0C]"
                                  />
                                  <span>{topic}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="mt-4 inline-block rounded-full bg-[#0B0B0C] px-3.5 py-1.5 font-mono text-[11px] text-[#D4FF3F]">
                              {mod.deliverable}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
