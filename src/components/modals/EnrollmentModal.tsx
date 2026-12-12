"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter(
          (el) =>
            el.getClientRects().length > 0 &&
            getComputedStyle(el).visibility !== "hidden"
        );

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (!dialogRef.current.contains(active)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
          return;
        }

        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      if (prevFocus && prevFocus !== document.body) {
        prevFocus.focus?.();
      }
    };
  }, [open]);

  const isOpen = ACADEMY_CONFIG.cohort.isOpen;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enroll-modal-title"
          data-lenis-prevent
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.24 }}
          className="theme-dark fixed inset-0 z-[100] flex justify-center overflow-y-auto overscroll-contain bg-[#0B0B0C]/85 p-[var(--space-16)] backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            initial={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, scale: 0.96, y: 16 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, scale: 0.97, y: 12 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative my-auto w-full min-w-0 max-w-2xl rounded-[var(--radius-card)] border border-[#F3EFE6]/16 bg-[#0B0B0C] p-[var(--space-16)] text-[#F3EFE6] shadow-2xl sm:p-[var(--space-24)] md:p-[40px]"
          >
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
                className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#F3EFE6]/20 text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <EnrollmentForm
              key={initialCourseId}
              initialCourseId={initialCourseId}
              onDone={onClose}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
