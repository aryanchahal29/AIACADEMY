"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { ACADEMY_CONFIG, IS_DRAFT_MODE, type CourseId } from "@/config/academy";
import {
  submitEnrollment,
  type EnrollmentResponse,
  type PaymentGateway,
} from "@/lib/payments";
import { trackEvent } from "@/lib/analytics";

interface EnrollmentFormProps {
  initialCourseId?: CourseId;
  onDone?: () => void;
}

function AnimatedCheckBadge({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D4FF3F] text-[#0B0B0C]"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <motion.path
          d="M5 13l4 4L19 7"
          initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: reducedMotion ? 0 : 0.45,
            delay: reducedMotion ? 0 : 0.1,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </svg>
    </span>
  );
}

export function EnrollmentForm({
  initialCourseId = "essentials",
  onDone,
}: EnrollmentFormProps) {
  const isCohortOpen = ACADEMY_CONFIG.cohort.isOpen;
  const totalSteps = isCohortOpen ? 3 : 2;
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  const [courseId, setCourseId] = useState<CourseId>(initialCourseId);
  const [gateway, setGateway] = useState<PaymentGateway>(
    ACADEMY_CONFIG.payment.defaultGateway
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [goalNote, setGoalNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<EnrollmentResponse | null>(
    null
  );

  const shouldFocusStepRef = useRef(false);
  const shouldFocusConfirmationRef = useRef(false);

  const stepFocusRef = useCallback((node: HTMLElement | null) => {
    if (node && shouldFocusStepRef.current) {
      shouldFocusStepRef.current = false;
      window.requestAnimationFrame(() => {
        if (node.isConnected) {
          node.focus({ preventScroll: true });
        }
      });
    }
  }, []);

  const confirmationFocusRef = useCallback((node: HTMLElement | null) => {
    if (node && shouldFocusConfirmationRef.current) {
      shouldFocusConfirmationRef.current = false;
      window.requestAnimationFrame(() => {
        if (node.isConnected) {
          node.focus({ preventScroll: true });
        }
      });
    }
  }, []);

  const stepVariants = useMemo(
    () => ({
      enter: (dir: number) =>
        prefersReducedMotion
          ? { opacity: 1, x: 0 }
          : { opacity: 0, x: dir * 28 },
      center: { opacity: 1, x: 0 },
      exit: (dir: number) =>
        prefersReducedMotion
          ? { opacity: 0, x: 0 }
          : { opacity: 0, x: dir * -28 },
    }),
    [prefersReducedMotion]
  );

  const selectedCourse =
    ACADEMY_CONFIG.courses.items.find((c) => c.id === courseId) ??
    ACADEMY_CONFIG.courses.items[0];

  const validateDetails = (): boolean => {
    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return false;
    }
    if (phone.replace(/\D/g, "").length < 7) {
      setError("Please enter a valid phone or WhatsApp number.");
      return false;
    }
    return true;
  };

  const goToStep = (nextStep: number, preserveError = false) => {
    if (!preserveError) setError(null);
    setDirection(nextStep >= step ? 1 : -1);
    shouldFocusStepRef.current = true;
    setStep(nextStep);
  };

  const handleNext = () => {
    if (step === 1 && !validateDetails()) {
      return;
    }
    goToStep(Math.min(totalSteps - 1, step + 1));
  };

  const handleBack = () => {
    goToStep(Math.max(0, step - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (step < totalSteps - 1) {
      handleNext();
      return;
    }

    if (!validateDetails()) {
      if (step !== 1) {
        goToStep(1, true);
      }
      return;
    }

    setSubmitting(true);

    try {
      const mode = isCohortOpen ? "enroll" : "waitlist";
      const result = await submitEnrollment({
        fullName,
        email,
        phone,
        courseId,
        gateway,
        mode,
        goalNote,
      });

      trackEvent("enrollment_submit", {
        courseId,
        gateway,
        mode: result.mode,
      });

      setDirection(1);
      shouldFocusConfirmationRef.current = true;
      setConfirmation(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <motion.div
        ref={confirmationFocusRef}
        tabIndex={-1}
        initial={
          prefersReducedMotion ? undefined : { opacity: 0, x: 24 }
        }
        animate={{ opacity: 1, x: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.3,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="space-y-6 py-2"
        aria-live="polite"
      >
        <div className="flex items-start gap-4 rounded-2xl border border-[#D4FF3F]/40 bg-[#141418] p-5">
          <AnimatedCheckBadge reducedMotion={prefersReducedMotion} />
          <div>
            <p className="youvo-mono text-[#D4FF3F]">
              {confirmation.mode === "waitlist"
                ? `Waitlist confirmed · ${confirmation.referenceId}`
                : `Registration received · ${confirmation.referenceId}`}
            </p>
            <h3 className="mt-1 font-serif text-[32px] leading-tight tracking-[-0.015em] text-[#F3EFE6]">
              Thanks, {fullName.trim().split(" ")[0]}.
            </h3>
            <p className="mt-2 text-[17px] leading-[1.6] text-[#C9C5BA]">
              {confirmation.message}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-[#F3EFE6]/12 bg-[#121215] p-5 text-[15px] sm:grid-cols-2">
          <div>
            <dt className="youvo-mono text-[#B5B1A6]">Course</dt>
            <dd className="mt-1 font-medium text-[#F3EFE6]">
              {selectedCourse.number} — {selectedCourse.title}
            </dd>
          </div>
          <div>
            <dt className="youvo-mono text-[#B5B1A6]">
              {confirmation.mode === "waitlist" ? "Status" : "Payment option"}
            </dt>
            <dd className="mt-1 font-medium text-[#F3EFE6] capitalize">
              {confirmation.mode === "waitlist"
                ? "Priority waitlist"
                : confirmation.gateway}
            </dd>
          </div>
          <div>
            <dt className="youvo-mono text-[#B5B1A6]">Email</dt>
            <dd className="mt-1 text-[#F3EFE6]">{email}</dd>
          </div>
          <div>
            <dt className="youvo-mono text-[#B5B1A6]">Phone</dt>
            <dd className="mt-1 text-[#F3EFE6]">{phone}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setConfirmation(null);
              goToStep(1);
            }}
            className="cursor-pointer rounded-full border border-[#F3EFE6]/20 px-5 py-2.5 text-[15px] font-medium text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] motion-reduce:transition-none motion-reduce:transform-none"
          >
            Edit details
          </button>
          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="cursor-pointer rounded-full bg-[#D4FF3F] px-6 py-2.5 text-[15px] font-semibold text-[#0B0B0C] motion-reduce:transition-none motion-reduce:transform-none"
            >
              Done
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  const stepLabels = isCohortOpen
    ? ["Course", "Details", "Payment"]
    : ["Course", "Details"];

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Step Progress Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {stepLabels.map((label, idx) => {
            const isCurrent = idx === step;
            const isPast = idx < step;
            return (
              <button
                key={label}
                type="button"
                disabled={idx > step}
                onClick={() => {
                  if (idx < step) goToStep(idx);
                }}
                className={`youvo-mono inline-flex items-center gap-1.5 rounded-full border px-3 py-1 transition-colors motion-reduce:transition-none motion-reduce:transform-none ${
                  isCurrent
                    ? "border-[#D4FF3F] bg-[#D4FF3F] text-[#0B0B0C]"
                    : isPast
                    ? "cursor-pointer border-[#F3EFE6]/25 text-[#F3EFE6] hover:border-[#D4FF3F]"
                    : "cursor-default border-[#F3EFE6]/12 text-[#B5B1A6]/70"
                }`}
              >
                <span>0{idx + 1}</span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>
        <span className="youvo-mono text-[#B5B1A6]">
          Step {step + 1} of {totalSteps}
        </span>
      </div>

      {/* Horizontal Step Slide Viewport */}
      <div className="overflow-x-hidden p-2 -m-2">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          {step === 0 && (
            <motion.fieldset
              key="step-course"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: prefersReducedMotion ? 0 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <legend className="youvo-mono text-[#B5B1A6]">
                1. Select course
              </legend>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ACADEMY_CONFIG.courses.items.map((course, idx) => {
                  const active = course.id === courseId;
                  return (
                    <button
                      key={course.id}
                      ref={idx === 0 ? stepFocusRef : undefined}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCourseId(course.id)}
                      className={`flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left transition-colors motion-reduce:transition-none motion-reduce:transform-none ${
                        active
                          ? "border-[#D4FF3F] bg-[#161712]"
                          : "border-[#F3EFE6]/14 bg-[#141417] hover:border-[#F3EFE6]/35"
                      }`}
                    >
                      <span className="youvo-mono text-[#B5B1A6]">
                        {course.number} {course.badge}
                      </span>
                      <span className="mt-1.5 font-sans text-xl font-medium text-[#F3EFE6]">
                        {course.title}
                      </span>
                      <span className="mt-1 text-[15px] text-[#C9C5BA]">
                        {course.priceDisplay} · {course.nextStartDate}
                      </span>
                      <span className="mt-2 text-[15px] leading-snug text-[#B5B1A6]">
                        {course.tagline}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.fieldset>
          )}

          {step === 1 && (
            <motion.div
              key="step-details"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: prefersReducedMotion ? 0 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <div className="sm:col-span-2">
                <label
                  htmlFor="enroll-name"
                  className="block text-[15px] font-medium text-[#C9C5BA]"
                >
                  Full name *
                </label>
                <input
                  ref={stepFocusRef}
                  id="enroll-name"
                  name="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-[16px] text-[#F3EFE6] placeholder:text-[#B5B1A6]/60 focus:border-[#D4FF3F]"
                />
              </div>

              <div>
                <label
                  htmlFor="enroll-email"
                  className="block text-[15px] font-medium text-[#C9C5BA]"
                >
                  Email address *
                </label>
                <input
                  id="enroll-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-[16px] text-[#F3EFE6] placeholder:text-[#B5B1A6]/60 focus:border-[#D4FF3F]"
                />
              </div>

              <div>
                <label
                  htmlFor="enroll-phone"
                  className="block text-[15px] font-medium text-[#C9C5BA]"
                >
                  Phone or WhatsApp *
                </label>
                <input
                  id="enroll-phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 / +1 ..."
                  className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-[16px] text-[#F3EFE6] placeholder:text-[#B5B1A6]/60 focus:border-[#D4FF3F]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="enroll-goal"
                  className="block text-[15px] font-medium text-[#C9C5BA]"
                >
                  What do you want to build or automate? (Optional)
                </label>
                <input
                  id="enroll-goal"
                  name="goalNote"
                  type="text"
                  value={goalNote}
                  onChange={(e) => setGoalNote(e.target.value)}
                  placeholder="e.g., Personal assistant, document chatbot, inbox automation..."
                  className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-[16px] text-[#F3EFE6] placeholder:text-[#B5B1A6]/60 focus:border-[#D4FF3F]"
                />
              </div>
            </motion.div>
          )}

          {step === 2 && isCohortOpen && (
            <motion.fieldset
              key="step-payment"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: prefersReducedMotion ? 0 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-2xl border border-[#F3EFE6]/14 bg-[#121215] p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <legend className="youvo-mono flex items-center gap-2 text-[#B5B1A6]">
                  <CreditCard
                    className="h-3.5 w-3.5 text-[#D4FF3F]"
                    aria-hidden="true"
                  />
                  <span>3. Payment method</span>
                </legend>
                {IS_DRAFT_MODE && (
                  <span className="youvo-mono text-[#D4FF3F]">
                    Draft: wire keys in .env.local
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {(
                  [
                    {
                      id: "razorpay",
                      label: ACADEMY_CONFIG.payment.razorpayLabel,
                    },
                    { id: "stripe", label: ACADEMY_CONFIG.payment.stripeLabel },
                  ] as const
                ).map((gw, idx) => (
                  <button
                    key={gw.id}
                    ref={idx === 0 ? stepFocusRef : undefined}
                    type="button"
                    aria-pressed={gateway === gw.id}
                    onClick={() => setGateway(gw.id)}
                    className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left text-[15px] font-medium transition-colors motion-reduce:transition-none motion-reduce:transform-none ${
                      gateway === gw.id
                        ? "border-[#D4FF3F] bg-[#D4FF3F]/10 text-[#F3EFE6]"
                        : "border-[#F3EFE6]/12 bg-[#0B0B0C] text-[#C9C5BA] hover:text-[#F3EFE6]"
                    }`}
                  >
                    {gw.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-[#F3EFE6]/10 pt-3 text-[15px] text-[#C9C5BA]">
                <div className="flex items-center justify-between">
                  <span>
                    {selectedCourse.number} — {selectedCourse.title}
                  </span>
                  <span className="font-medium text-[#F3EFE6]">
                    {selectedCourse.priceDisplay}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[15px] text-[#B5B1A6]">
                  <span>Applicant</span>
                  <span>
                    {fullName} · {email}
                  </span>
                </div>
              </div>
            </motion.fieldset>
          )}
        </AnimatePresence>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-[15px] text-red-200"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col items-stretch justify-between gap-4 border-t border-[#F3EFE6]/12 pt-4 sm:flex-row sm:items-center">
        <p className="flex items-center gap-2 text-[15px] text-[#C9C5BA]">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[#D4FF3F]"
            aria-hidden="true"
          />
          <span>{selectedCourse.refundLine}</span>
        </p>

        <div className="flex items-center justify-end gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F3EFE6]/20 px-5 py-3 text-[15px] font-medium text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] motion-reduce:transition-none motion-reduce:transform-none"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </button>
          )}

          {step < totalSteps - 1 ? (
            <button
              key="btn-continue"
              type="button"
              onClick={handleNext}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#D4FF3F] px-7 py-3 text-[15px] font-semibold text-[#0B0B0C] transition-transform [@media(hover:hover)]:hover:scale-[1.02] motion-reduce:transition-none motion-reduce:transform-none"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              key="btn-submit"
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#D4FF3F] px-7 py-3 text-[15px] font-semibold text-[#0B0B0C] transition-transform [@media(hover:hover)]:hover:scale-[1.02] disabled:opacity-60 motion-reduce:transition-none motion-reduce:transform-none"
            >
              {submitting && (
                <Loader2
                  className="h-4 w-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              <span>
                {submitting
                  ? "Submitting..."
                  : isCohortOpen
                  ? `Enroll · ${gateway === "razorpay" ? "Razorpay" : "Stripe"}`
                  : "Join waitlist"}
              </span>
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
