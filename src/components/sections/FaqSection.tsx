"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { ACADEMY_CONFIG } from "@/config/academy";
import { TextReveal } from "@/components/ui/TextReveal";

export function FaqSection() {
  const [openId, setOpenId] = useState<string>(ACADEMY_CONFIG.faq.items[0].id);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="faq" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex items-center justify-between border-b border-[var(--surface-border)] pb-4">
          <span className="font-mono text-xs tracking-[0.2em] text-[var(--surface-muted)]">
            {ACADEMY_CONFIG.faq.sectionLabel}
          </span>
          <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--surface-muted)]">
            CLARITY FIRST
          </span>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <TextReveal>
              <h2 className="font-serif text-[clamp(2.4rem,4.6vw,4rem)] leading-[0.98] tracking-[-0.03em] text-[var(--surface-fg)]">
                {ACADEMY_CONFIG.faq.heading}
              </h2>
            </TextReveal>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--surface-muted)] sm:text-base">
              {ACADEMY_CONFIG.faq.subheading}
            </p>
          </div>

          <div className="divide-y divide-[var(--surface-border)] border-y border-[var(--surface-border)] lg:col-span-7">
            {ACADEMY_CONFIG.faq.items.map((item) => {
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
                      className="flex w-full items-center justify-between gap-4 py-6 text-left transition-opacity hover:opacity-80"
                    >
                      <span className="font-serif text-2xl tracking-tight text-[var(--surface-fg)] sm:text-[1.7rem]">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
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
                        <p className="pb-6 pr-8 text-sm leading-relaxed text-[var(--surface-muted)] sm:text-base">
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
