"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus, Minus, ArrowRight } from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { trackEvent } from "@/lib/analytics";

interface CurriculumSectionProps {
  onEnroll: (courseId: CourseId, source?: string) => void;
}

export function CurriculumSection({ onEnroll }: CurriculumSectionProps) {
  const [activeTrack, setActiveTrack] = useState<CourseId>("essentials");
  const [openModuleId, setOpenModuleId] = useState<string>(
    ACADEMY_CONFIG.curriculum.tracks.essentials[0].id
  );
  const prefersReducedMotion = useReducedMotion();

  const modules = ACADEMY_CONFIG.curriculum.tracks[activeTrack];
  const activeIdx = Math.max(
    0,
    modules.findIndex((m) => m.id === openModuleId)
  );
  const activeNumber = String(activeIdx + 1).padStart(2, "0");

  const ctaLabel = ACADEMY_CONFIG.cohort.isOpen
    ? "Enroll"
    : ACADEMY_CONFIG.nav.waitlistLabel;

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
      const nextTrack = current === "essentials" ? "mastery" : "essentials";
      handleTrackSwitch(nextTrack);
      document.getElementById(`tab-${nextTrack}`)?.focus();
    }
  };

  return (
    <section
      id="curriculum"
      className="theme-light youvo-section relative"
    >
      <div className="youvo-container">
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="youvo-mono text-[var(--surface-label)]">
            {ACADEMY_CONFIG.curriculum.sectionLabel}
          </span>
          <div className="flex items-center gap-[var(--space-8)] overflow-hidden">
            <span className="youvo-mono text-[var(--surface-label)]">MODULE</span>
            <div className="relative h-5 w-8 overflow-hidden text-right">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={`${activeTrack}-${activeNumber}`}
                  initial={
                    prefersReducedMotion ? undefined : { y: 14, opacity: 0 }
                  }
                  animate={{ y: 0, opacity: 1 }}
                  exit={
                    prefersReducedMotion ? undefined : { y: -14, opacity: 0 }
                  }
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="youvo-mono block text-[#2A2823]"
                >
                  {activeNumber}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* 48px below label row -> 5/7 sticky two-column layout */}
        <div className="mt-[var(--space-48)] grid grid-cols-1 gap-[var(--space-24)] lg:grid-cols-12">
          <div className="lg:sticky lg:top-[120px] lg:col-span-5 lg:self-start">
            <TextReveal>
              <h2 className="youvo-h2 text-[#2A2823]">
                {ACADEMY_CONFIG.curriculum.heading}
              </h2>
            </TextReveal>
            <p className="youvo-prose mt-[var(--space-20)] text-[18px] leading-[1.6] text-[#4A463F]">
              {ACADEMY_CONFIG.curriculum.subheading}
            </p>

            {/* Accessible Tab Switcher */}
            <div
              role="tablist"
              aria-label="Course curriculum tracks"
              className="mt-[var(--space-32)] inline-flex max-w-full rounded-full border border-[var(--surface-border)] bg-[var(--surface-card)] p-1.5"
            >
              {(
                [
                  { id: "essentials", label: "01 AI Essentials" },
                  { id: "mastery", label: "02 AI Mastery" },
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
                    tabIndex={isSelected ? 0 : -1}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => handleTrackSwitch(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, tab.id)}
                    className={`relative cursor-pointer rounded-full px-3 py-[var(--space-12)] text-center text-[15px] leading-snug font-medium transition-colors sm:px-[var(--space-24)] ${
                      isSelected
                        ? "text-[#F3EFE6]"
                        : "text-[#2A2823] hover:opacity-75"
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

            <div className="mt-[var(--space-32)] hidden lg:block">
              <MagneticButton
                onClick={() => {
                  trackEvent("cta_click", {
                    location: "curriculum",
                    courseId: activeTrack,
                    label: ctaLabel,
                  });
                  onEnroll(activeTrack, "curriculum");
                }}
                wipeVariant="volt"
                className="inline-flex items-center rounded-full border border-[#0B0B0C] bg-transparent px-[var(--space-24)] py-[var(--space-12)] text-[15px] font-semibold text-[#2A2823]"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>

          {/* Right Animated Accordion Modules (subtle background hover) */}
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
                  <div key={mod.id}>
                    <h3 className="m-0">
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={regionId}
                        onClick={() => setOpenModuleId(isOpen ? "" : mod.id)}
                        className="flex w-full cursor-pointer items-start justify-between gap-[var(--space-16)] rounded-[12px] px-[var(--space-12)] py-[var(--space-24)] text-left transition-colors duration-150 hover:bg-[#0B0B0C]/[0.04]"
                      >
                        <div className="flex flex-col gap-[var(--space-4)] sm:flex-row sm:items-baseline sm:gap-[var(--space-24)]">
                          <span className="youvo-mono w-24 shrink-0 text-[#5B574E]">
                            {mod.week}
                          </span>
                          <span className="font-sans text-[18px] font-medium tracking-[-0.01em] text-[#2A2823] sm:text-[20px]">
                            {mod.title}
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isOpen
                              ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#D4FF3F]"
                              : "border-[var(--surface-border)] text-[#2A2823]"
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
                            duration: prefersReducedMotion ? 0 : 0.32,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="px-[var(--space-12)] pb-[var(--space-24)] sm:pl-[8.25rem]">
                            <p className="youvo-prose text-[17px] leading-[1.6] text-[#4A463F]">
                              {mod.description}
                            </p>

                            <ul className="mt-[var(--space-16)] space-y-[var(--space-8)]">
                              {mod.topics.map((topic) => (
                                <li
                                  key={topic}
                                  className="flex items-center gap-[var(--space-12)] text-[17px] text-[#2A2823]"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rounded-full bg-[#0B0B0C]"
                                  />
                                  <span>{topic}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="mt-[var(--space-16)] inline-block rounded-full bg-[#0B0B0C] px-[var(--space-16)] py-[var(--space-8)] text-[15px] font-medium text-[#D4FF3F]">
                              {mod.youllMake}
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
