"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus, Minus, ArrowRight } from "lucide-react";
import {
  ACADEMY_CONFIG,
  getModuleToolTourText,
  type CourseId,
} from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { trackEvent } from "@/lib/analytics";

const ToolLibrary = dynamic(
  () => import("@/components/sections/ToolLibrary").then((mod) => mod.ToolLibrary),
  { ssr: true }
);

gsap.registerPlugin(ScrollTrigger);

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
  const foundIdx = modules.findIndex((m) => m.id === openModuleId);
  const activeNumber =
    foundIdx >= 0 ? String(foundIdx + 1).padStart(2, "0") : "--";

  const ctaLabel = ACADEMY_CONFIG.cohort.isOpen
    ? "Enroll"
    : ACADEMY_CONFIG.nav.waitlistLabel;

  // Keep ScrollTrigger triggers downstream accurate when tab/accordion height changes
  const prevTrackRef = useRef<CourseId>(activeTrack);
  useEffect(() => {
    const trackChanged = prevTrackRef.current !== activeTrack;
    prevTrackRef.current = activeTrack;
    const delayMs = trackChanged ? 650 : 360;
    const tid = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, delayMs);
    return () => window.clearTimeout(tid);
  }, [activeTrack, openModuleId]);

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
      data-theme="light"
      className="theme-light youvo-section relative bg-[var(--surface-bg)]"
    >
      <div className="youvo-container">
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="type-label text-[var(--surface-label)]">
            {ACADEMY_CONFIG.curriculum.sectionLabel}
          </span>
          <div className="flex items-center gap-[var(--space-8)] overflow-hidden">
            <span className="type-label text-[var(--surface-label)]">MODULE</span>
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
                  className="type-number block text-[#2A2823]"
                >
                  {activeNumber}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* 48px below label row -> 5/7 sticky two-column layout */}
        <div className="mt-[var(--space-48)] grid grid-cols-1 gap-[var(--space-24)] lg:grid-cols-12">
          <div className="relative lg:sticky lg:top-[120px] lg:col-span-5 lg:self-start">
            <div className="relative z-10">
              <TextReveal>
                <h2 className="type-display-l text-[#2A2823]">
                  {ACADEMY_CONFIG.curriculum.heading ===
                  "What you'll learn, module by module." ? (
                    <>
                      {"What you'll learn, "}
                      <em className="italic">module by module.</em>
                    </>
                  ) : (
                    ACADEMY_CONFIG.curriculum.heading
                  )}
                </h2>
              </TextReveal>
              <p className="type-lead mt-[var(--space-20)] text-[#4A463F]">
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
                      className={`type-ui-strong relative cursor-pointer rounded-full px-3 py-[var(--space-12)] text-center transition-colors sm:px-[var(--space-24)] ${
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
                  className="type-ui-strong inline-flex items-center rounded-full border border-[#0B0B0C] bg-transparent px-[var(--space-24)] py-[var(--space-12)] text-[#2A2823]"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
              </div>
            </div>

            {/* Faint CSS 3D perspective grid floor strictly below the left sticky controls, never under body text (<= 10% opacity) */}
            <div
              aria-hidden="true"
              className="pointer-events-none relative mt-[var(--space-24)] hidden h-36 w-full overflow-hidden lg:block"
            >
              <div className="curriculum-grid-floor h-full w-full opacity-[0.10]" />
            </div>
          </div>

          {/* Right Animated Accordion Modules (cross-fade & slide on tab switch: 200ms out, 400ms in) */}
          <div
            role="tabpanel"
            id={`panel-${activeTrack}`}
            aria-labelledby={`tab-${activeTrack}`}
            className="lg:col-span-7"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTrack}
                initial={
                  prefersReducedMotion ? undefined : { opacity: 0, x: 16 }
                }
                animate={{
                  opacity: 1,
                  x: 0,
                  transition: {
                    duration: prefersReducedMotion ? 0 : 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  },
                }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : {
                        opacity: 0,
                        x: -16,
                        transition: {
                          duration: 0.2,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      }
                }
                className="divide-y divide-[var(--surface-border)] border-y border-[var(--surface-border)]"
              >
                {activeTrack === "mastery" && (
                  <div className="flex flex-col justify-between gap-[var(--space-16)] px-[var(--space-12)] py-[var(--space-24)] sm:flex-row sm:items-baseline">
                    <div className="flex flex-col gap-[var(--space-4)] sm:flex-row sm:items-baseline sm:gap-[var(--space-24)]">
                      <span className="type-number w-24 shrink-0 whitespace-nowrap text-[#5B574E]">
                        {ACADEMY_CONFIG.curriculum.masteryPartA.label}
                      </span>
                      <span className="type-title-closed text-[#2A2823]">
                        {ACADEMY_CONFIG.curriculum.masteryPartA.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTrackSwitch("essentials")}
                      className="type-meta-strong inline-flex w-fit shrink-0 cursor-pointer items-center gap-[var(--space-8)] whitespace-nowrap text-[#0B0B0C] underline decoration-[#0B0B0C]/40 underline-offset-4 transition-colors hover:decoration-[#0B0B0C]"
                    >
                      <span>
                        {ACADEMY_CONFIG.curriculum.masteryPartA.switchLabel}
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                )}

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
                            <span className="type-number w-24 shrink-0 whitespace-nowrap text-[#5B574E]">
                              {mod.week}
                            </span>
                            <span
                              className={`${
                                isOpen ? "type-title" : "type-title-closed"
                              } text-[#2A2823]`}
                            >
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
                              <p className="type-body text-[#4A463F]">
                                {mod.description}
                              </p>

                              <ul className="mt-[var(--space-16)] space-y-[var(--space-8)]">
                                {mod.topics.map((topic) => (
                                  <li
                                    key={topic}
                                    className="type-body flex items-center gap-[var(--space-12)] text-[#2A2823]"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="h-1.5 w-1.5 rounded-full bg-[#0B0B0C]"
                                    />
                                    <span>{topic}</span>
                                  </li>
                                ))}
                                {(() => {
                                  const toolTourText =
                                    ACADEMY_CONFIG.toolsLibrary.enabled
                                      ? getModuleToolTourText(
                                          mod.id,
                                          ACADEMY_CONFIG.toolsLibrary.tools
                                        )
                                      : null;
                                  if (!toolTourText) return null;
                                  return (
                                    <li className="type-body flex items-center gap-[var(--space-12)] text-[#2A2823]">
                                      <span
                                        aria-hidden="true"
                                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B0B0C]"
                                      />
                                      <span>{toolTourText}</span>
                                    </li>
                                  );
                                })()}
                              </ul>

                              <motion.div
                                initial={
                                  prefersReducedMotion
                                    ? undefined
                                    : { opacity: 0, x: -14 }
                                }
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                  duration: prefersReducedMotion ? 0 : 0.36,
                                  delay: prefersReducedMotion ? 0 : 0.08,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                className="type-meta-strong mt-[var(--space-16)] inline-block rounded-full bg-[#0B0B0C] px-[var(--space-16)] py-[var(--space-8)] text-[#D4FF3F]"
                              >
                                {mod.youllMake}
                              </motion.div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        {ACADEMY_CONFIG.toolsLibrary.enabled && <ToolLibrary />}
      </div>
    </section>
  );
}
