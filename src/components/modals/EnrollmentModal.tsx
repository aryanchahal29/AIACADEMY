"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { CourseId } from "@/config/academy";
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="enroll-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#0B0B0C]/85 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-2xl rounded-[2rem] border border-[#F3EFE6]/16 bg-[#0B0B0C] p-6 text-[#F3EFE6] shadow-2xl sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#F3EFE6]/12 pb-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#D4FF3F]">
              YOUVO AI ACADEMY • COHORT REGISTRATION
            </span>
            <h2
              id="enroll-modal-title"
              className="mt-1 font-serif text-3xl tracking-tight sm:text-4xl"
            >
              Reserve your seat
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close enrollment dialog"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F3EFE6]/20 text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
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
