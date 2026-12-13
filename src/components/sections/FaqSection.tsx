"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ACADEMY_CONFIG } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";

gsap.registerPlugin(ScrollTrigger);

export function FaqSection() {
  const visibleFaqItems = ACADEMY_CONFIG.toolsLibrary.enabled
    ? ACADEMY_CONFIG.faq.items
    : ACADEMY_CONFIG.faq.items.filter((item) => item.id !== "faq-tools-cost");
  const [openId, setOpenId] = useState<string>(visibleFaqItems[0].id);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const tid = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 320);
    return () => window.clearTimeout(tid);
  }, [openId]);

  return (
    <section
      id="faq"
      data-theme="light"
      className="theme-light youvo-section relative bg-[var(--surface-bg)]"
    >
      <div className="youvo-container">
        <div className="flex items-center justify-between border-b border-[var(--surface-border)] pb-[var(--space-16)]">
          <span className="type-label text-[#5B574E]">
            {ACADEMY_CONFIG.faq.sectionLabel}
          </span>
        </div>

        {/* 5/7 split with sticky left headline column */}
        <div className="mt-[var(--space-48)] grid grid-cols-1 gap-[var(--space-24)] lg:grid-cols-12 lg:gap-[var(--space-32)]">
          <div className="lg:sticky lg:top-[120px] lg:col-span-5 lg:self-start">
            <TextReveal>
              <h2 className="type-display-l text-[#0B0B0C]">
                {ACADEMY_CONFIG.faq.heading ===
                "Straight answers before you join." ? (
                  <>
                    Straight answers{" "}
                    <em className="italic">before you join.</em>
                  </>
                ) : (
                  ACADEMY_CONFIG.faq.heading
                )}
              </h2>
            </TextReveal>
            <p className="type-lead mt-[var(--space-20)] text-[#4A463F]">
              {ACADEMY_CONFIG.faq.subheading}
            </p>
          </div>

          <div className="divide-y divide-[var(--surface-border)] border-y border-[var(--surface-border)] lg:col-span-7">
            {visibleFaqItems.map((item) => {
              const isOpen = openId === item.id;
              const btnId = `faq-btn-${item.id}`;
              const panelId = `faq-panel-${item.id}`;

              return (
                <div key={item.id}>
                  <h3 className="m-0">
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? "" : item.id)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-[var(--space-16)] rounded-[12px] px-[var(--space-12)] py-[var(--space-24)] text-left transition-colors duration-200 hover:bg-[#0B0B0C]/[0.04]"
                    >
                      <span className="type-title text-[#0B0B0C] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(hover:hover)]:group-hover:translate-x-1">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                          isOpen
                            ? "border-[#0B0B0C] bg-[#0B0B0C] text-[#D4FF3F]"
                            : "border-[var(--surface-border)] text-[#0B0B0C]"
                        }`}
                      >
                        {/* Rotating +/- glyph: rotates vertical bar to horizontal '-' and fades horizontal bar when open */}
                        <span
                          className={`relative block h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                            isOpen ? "rotate-90" : "rotate-0"
                          }`}
                        >
                          <span
                            className={`absolute top-1/2 left-0 h-[1.5px] w-full -translate-y-1/2 rounded-full bg-current transition-opacity duration-200 motion-reduce:transition-none ${
                              isOpen ? "opacity-0" : "opacity-100"
                            }`}
                          />
                          <span className="absolute top-0 left-1/2 h-full w-[1.5px] -translate-x-1/2 rounded-full bg-current" />
                        </span>
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={btnId}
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
                          duration: prefersReducedMotion ? 0 : 0.28,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <p className="type-body px-[var(--space-12)] pb-[var(--space-24)] pr-[var(--space-32)] text-[#2A2823]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
