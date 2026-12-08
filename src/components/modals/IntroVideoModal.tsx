"use client";

import { useEffect, useRef } from "react";
import { X, Play } from "lucide-react";
import { ACADEMY_CONFIG } from "@/config/academy";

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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B0B0C]/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl rounded-[2rem] border border-[#F3EFE6]/16 bg-[#0B0B0C] p-6 text-[#F3EFE6] shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#F3EFE6]/12 pb-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#D4FF3F]">
              {introModal.eyebrow}
            </span>
            <h2
              id="intro-modal-title"
              className="mt-1 font-serif text-3xl tracking-tight"
            >
              {introModal.title}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close intro modal"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F3EFE6]/20 text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Video Embed or Placeholder Frame */}
        {introModal.videoEmbedUrl ? (
          <div className="mt-6 aspect-video w-full overflow-hidden rounded-2xl border border-[#F3EFE6]/16 bg-[#141417]">
            <iframe
              src={introModal.videoEmbedUrl}
              title={introModal.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        ) : (
          <div className="mt-6 flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#F3EFE6]/20 bg-[#141417] p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#D4FF3F] text-[#0B0B0C]">
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            </div>
            <p className="mt-4 font-mono text-xs uppercase tracking-wider text-[#F3EFE6]">
              Video Embed Placeholder
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#A8A298]">
              {introModal.description}
            </p>
          </div>
        )}

        <ul className="mt-6 space-y-2 border-t border-[#F3EFE6]/12 pt-5 text-sm text-[#A8A298]">
          {introModal.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4FF3F]"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => {
              onClose();
              onExploreCourses();
            }}
            className="rounded-full bg-[#D4FF3F] px-6 py-2.5 text-sm font-semibold text-[#0B0B0C] transition-transform hover:scale-[1.02]"
          >
            Compare Courses 01 & 02
          </button>
        </div>
      </div>
    </div>
  );
}
