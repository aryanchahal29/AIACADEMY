"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { EnrollmentForm } from "@/components/enrollment/EnrollmentForm";

interface EnrollmentModalProps {
  open: boolean;
  initialCourseId: CourseId;
  onClose: () => void;
}

export function EnrollmentModal({
  open,
  initialCourseId,
  onClose,
}: EnrollmentModalProps) {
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

  const isOpen = ACADEMY_CONFIG.cohort.isOpen;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="enroll-modal-title"
      data-lenis-prevent
      className="theme-dark fixed inset-0 z-[100] flex justify-center overflow-y-auto overscroll-contain bg-[#0B0B0C]/85 p-[var(--space-16)] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full min-w-0 max-w-2xl rounded-[var(--radius-card)] border border-[#F3EFE6]/16 bg-[#0B0B0C] p-[var(--space-16)] text-[#F3EFE6] shadow-2xl sm:p-[var(--space-24)] md:p-[40px]">
        <div className="mb-[var(--space-24)] flex items-start justify-between gap-[var(--space-16)] border-b border-[#F3EFE6]/12 pb-[var(--space-16)]">
          <div>
            <span className="youvo-mono text-[#D4FF3F]">
              {ACADEMY_CONFIG.brand.fullName}
            </span>
            <h2
              id="enroll-modal-title"
              className="mt-[var(--space-4)] font-serif text-[32px] leading-tight tracking-[-0.015em]"
            >
              {isOpen ? "Enroll in the next cohort" : "Join the waitlist"}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close enrollment dialog"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#F3EFE6]/20 text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <EnrollmentForm
          key={initialCourseId}
          initialCourseId={initialCourseId}
          onDone={onClose}
        />
      </div>
    </div>
  );
}
