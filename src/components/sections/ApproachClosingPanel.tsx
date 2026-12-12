"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, MessageCircle } from "lucide-react";
import { ACADEMY_CONFIG, resolveConfigCopy } from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { trackEvent } from "@/lib/analytics";

gsap.registerPlugin(ScrollTrigger);

export const APPROACH_CLOSING_PANEL_CONFIG = {
  title: "Not sure where to start?",
  lead: "Answer three questions and I'll tell you which course fits.",
  quizCtaLabel: "Take the 3-question quiz",
  whatsappCtaLabel: "Ask me on WhatsApp",
  instructorLinkLabel: "Meet your instructor",
};

export function ApproachClosingPanel() {
  const { scrollTo } = useSmoothScroll();
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) return;

    let tween: gsap.core.Tween | null = null;
    let failSafe: number | undefined;

    const ctx = gsap.context(() => {
      tween = gsap.from(el, {
        y: 40,
        opacity: 0,
        duration: 0.78,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true,
          onEnter: () => {
            if (failSafe !== undefined) {
              window.clearTimeout(failSafe);
              failSafe = undefined;
            }
          },
        },
      });
    }, el);

    failSafe = window.setTimeout(() => {
      const currentRect = el.getBoundingClientRect();
      if (
        currentRect.top < window.innerHeight * 0.96 &&
        el.style.opacity === "0"
      ) {
        tween?.kill();
        el.style.opacity = "1";
        el.style.transform = "";
      }
    }, 1800);

    return () => {
      if (failSafe !== undefined) window.clearTimeout(failSafe);
      ctx.revert();
    };
  }, []);

  const { instructor, brand } = ACADEMY_CONFIG;

  const portraitImage =
    instructor.portraitImage && instructor.portraitImage.trim().length > 0
      ? instructor.portraitImage
      : null;

  const firstCredential =
    instructor.credentials
      .map((credential) => resolveConfigCopy(credential))
      .find((credential): credential is string => credential !== null) ?? null;

  const rawWhatsappUrl: string = brand.whatsappUrl ?? "";
  const whatsappUrl =
    rawWhatsappUrl.trim().length > 0 ? rawWhatsappUrl.trim() : null;

  return (
    <div
      ref={panelRef}
      className="theme-dark mt-[var(--space-64)] rounded-[var(--radius-card)] border border-[#0B0B0C] bg-[#0B0B0C] p-[var(--space-24)] text-[#F3EFE6] md:p-[40px]"
    >
      <div className="grid grid-cols-1 items-center gap-[var(--space-32)] lg:grid-cols-12">
        <div className={portraitImage ? "lg:col-span-7" : "lg:col-span-12"}>
          <h3 className="type-title-l text-[#F3EFE6]">
            {APPROACH_CLOSING_PANEL_CONFIG.title}
          </h3>
          <p className="type-lead mt-[var(--space-12)] text-[#C9C5BA]">
            {APPROACH_CLOSING_PANEL_CONFIG.lead}
          </p>

          <div className="mt-[var(--space-24)] flex flex-wrap items-center gap-[var(--space-12)]">
            <MagneticButton
              onClick={() => {
                trackEvent("approach_quiz_click", {
                  location: "approach_closing_panel",
                  label: APPROACH_CLOSING_PANEL_CONFIG.quizCtaLabel,
                });
                scrollTo("#course-selector-quiz");
              }}
              wipeVariant="ink"
              className="type-ui-strong inline-flex min-h-12 items-center rounded-full bg-[#D4FF3F] px-[var(--space-24)] py-[var(--space-12)] text-[#0B0B0C]"
            >
              <span>{APPROACH_CLOSING_PANEL_CONFIG.quizCtaLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => {
                  trackEvent("approach_whatsapp_click", {
                    location: "approach_closing_panel",
                    label: APPROACH_CLOSING_PANEL_CONFIG.whatsappCtaLabel,
                  });
                }}
                className="type-ui-strong inline-flex min-h-12 items-center gap-[var(--space-8)] rounded-full border border-[#F3EFE6]/25 px-[var(--space-24)] py-[var(--space-12)] text-[#F3EFE6] transition-colors duration-200 motion-reduce:transition-none hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{APPROACH_CLOSING_PANEL_CONFIG.whatsappCtaLabel}</span>
              </a>
            )}
          </div>
        </div>

        {portraitImage && (
          <div className="flex items-start gap-[var(--space-20)] border-t border-[#F3EFE6]/16 pt-[var(--space-24)] lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-[var(--space-32)]">
            <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-full border border-[#F3EFE6]/20 bg-[#141418]">
              <Image
                src={portraitImage}
                alt={instructor.portraitAlt}
                fill
                sizes="72px"
                className="object-cover grayscale contrast-110"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#F3EFE6]/10 mix-blend-soft-light"
              />
              <div
                aria-hidden="true"
                className="film-grain pointer-events-none absolute inset-0 opacity-15"
              />
            </div>

            <div className="min-w-0">
              <p className="type-title text-[#F3EFE6]">{instructor.name}</p>
              {firstCredential && (
                <p className="type-meta mt-[var(--space-4)] text-[#C9C5BA]">
                  {firstCredential}
                </p>
              )}
              <a
                href="#instructor"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#instructor");
                }}
                className="type-ui-strong group mt-[var(--space-12)] inline-flex items-center gap-[var(--space-8)] text-[#F3EFE6] underline decoration-[#F3EFE6]/35 underline-offset-4 transition-colors hover:text-[#D4FF3F] hover:decoration-[#D4FF3F]"
              >
                <span>{APPROACH_CLOSING_PANEL_CONFIG.instructorLinkLabel}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 motion-reduce:transition-none [@media(hover:hover)]:motion-safe:group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
