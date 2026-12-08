"use client";

import { useEffect, useRef } from "react";
import { X, Play } from "lucide-react";
import { ACADEMY_CONFIG, IS_DRAFT_MODE } from "@/config/academy";

interface IntroVideoModalProps {
  open: boolean;
  onClose: () => void;
  onExploreCourses: () => void;
}

export function IntroVideoModal({
  open,
  onClose,
  onExploreCourses,
}: IntroVideoModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const { introModal } = ACADEMY_CONFIG.hero;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-modal-title"
      data-lenis-prevent
      className="theme-dark fixed inset-0 z-[100] flex justify-center overflow-y-auto overscroll-contain bg-[#0B0B0C]/85 p-[var(--space-16)] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full min-w-0 max-w-2xl rounded-[var(--radius-card)] border border-[#F3EFE6]/16 bg-[#0B0B0C] p-[var(--space-16)] text-[#F3EFE6] shadow-2xl sm:p-[var(--space-24)] md:p-[40px]">
        <div className="flex items-start justify-between gap-[var(--space-16)] border-b border-[#F3EFE6]/12 pb-[var(--space-16)]">
          <div>
            <span className="youvo-mono text-[#D4FF3F]">
              {introModal.eyebrow}
            </span>
            <h2
              id="intro-modal-title"
              className="mt-[var(--space-4)] font-serif text-[32px] leading-tight tracking-[-0.015em]"
            >
              {introModal.title}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close intro modal"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#F3EFE6]/20 text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {introModal.videoEmbedUrl ? (
          <div className="mt-[var(--space-24)] aspect-video w-full overflow-hidden rounded-[var(--radius-panel)] border border-[#F3EFE6]/16 bg-[#141417]">
            <iframe
              src={introModal.videoEmbedUrl}
              title={introModal.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        ) : (
          <div className="mt-[var(--space-24)] flex min-h-36 w-full flex-col items-center justify-center rounded-[var(--radius-panel)] border border-[#F3EFE6]/14 bg-[#141417] p-[var(--space-16)] text-center sm:aspect-video sm:p-[var(--space-24)]">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#D4FF3F] text-[#0B0B0C] sm:size-14">
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            </div>
            <p className="mt-[var(--space-16)] font-sans text-[17px] font-medium text-[#F3EFE6]">
              Course walkthrough coming soon
            </p>
            <p className="mt-[var(--space-8)] max-w-md text-[15px] leading-[1.6] text-[#C9C5BA]">
              {IS_DRAFT_MODE
                ? introModal.draftHint
                : "Here is what I cover in both live cohorts before you pick a track."}
            </p>
          </div>
        )}

        <ul className="mt-[var(--space-24)] space-y-[var(--space-12)] border-t border-[#F3EFE6]/12 pt-[var(--space-24)] text-[15px] text-[#C9C5BA]">
          {introModal.highlights.map((item) => (
            <li key={item} className="flex items-start gap-[var(--space-12)]">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4FF3F]"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-[var(--space-24)] flex justify-end">
          <button
            type="button"
            onClick={() => {
              onClose();
              onExploreCourses();
            }}
            className="rounded-full bg-[#D4FF3F] px-[var(--space-24)] py-[var(--space-12)] text-[15px] font-semibold text-[#0B0B0C] transition-transform hover:scale-[1.02]"
          >
            {ACADEMY_CONFIG.hero.primaryCta}
          </button>
        </div>
      </div>
    </div>
  );
}
