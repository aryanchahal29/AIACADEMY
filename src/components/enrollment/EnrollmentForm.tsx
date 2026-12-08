"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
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

export function EnrollmentForm({
  initialCourseId = "essentials",
  onDone,
}: EnrollmentFormProps) {
  const isCohortOpen = ACADEMY_CONFIG.cohort.isOpen;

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

  const selectedCourse =
    ACADEMY_CONFIG.courses.items.find((c) => c.id === courseId) ??
    ACADEMY_CONFIG.courses.items[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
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
      <div className="space-y-6 py-4" aria-live="polite">
        <div className="flex items-start gap-4 rounded-2xl border border-[#D4FF3F]/40 bg-[#141418] p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D4FF3F] text-[#0B0B0C]">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="youvo-mono text-[#D4FF3F]">
              {confirmation.mode === "waitlist"
                ? `Waitlist confirmed · ${confirmation.referenceId}`
                : `Registration received · ${confirmation.referenceId}`}
            </p>
            <h3 className="mt-1 font-serif text-[32px] leading-tight tracking-[-0.015em] text-[#F3EFE6]">
              Thanks, {fullName.split(" ")[0]}.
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
            onClick={() => setConfirmation(null)}
            className="rounded-full border border-[#F3EFE6]/20 px-5 py-2.5 text-[15px] font-medium text-[#F3EFE6] hover:border-[#D4FF3F]"
          >
            Edit details
          </button>
          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="rounded-full bg-[#D4FF3F] px-6 py-2.5 text-[15px] font-semibold text-[#0B0B0C]"
            >
              Done
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Course Choice */}
      <fieldset>
        <legend className="youvo-mono text-[#B5B1A6]">
          1. Select course
        </legend>
        <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ACADEMY_CONFIG.courses.items.map((course) => {
            const active = course.id === courseId;
            return (
              <button
                key={course.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCourseId(course.id)}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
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
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Applicant Details */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="enroll-name"
            className="block text-[15px] font-medium text-[#C9C5BA]"
          >
            Full name *
          </label>
          <input
            id="enroll-name"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-[16px] text-[#F3EFE6] placeholder:text-[#B5B1A6]/60 focus:border-[#D4FF3F] focus:outline-none"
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
            className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-[16px] text-[#F3EFE6] placeholder:text-[#B5B1A6]/60 focus:border-[#D4FF3F] focus:outline-none"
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
            className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-[16px] text-[#F3EFE6] placeholder:text-[#B5B1A6]/60 focus:border-[#D4FF3F] focus:outline-none"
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
            className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-[16px] text-[#F3EFE6] placeholder:text-[#B5B1A6]/60 focus:border-[#D4FF3F] focus:outline-none"
          />
        </div>
      </div>

      {/* Payment Step (shown when cohort is open) */}
      {isCohortOpen && (
        <fieldset className="rounded-2xl border border-[#F3EFE6]/14 bg-[#121215] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <legend className="youvo-mono flex items-center gap-2 text-[#B5B1A6]">
              <CreditCard className="h-3.5 w-3.5 text-[#D4FF3F]" aria-hidden="true" />
              <span>2. Payment method</span>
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
                { id: "razorpay", label: ACADEMY_CONFIG.payment.razorpayLabel },
                { id: "stripe", label: ACADEMY_CONFIG.payment.stripeLabel },
              ] as const
            ).map((gw) => (
              <button
                key={gw.id}
                type="button"
                aria-pressed={gateway === gw.id}
                onClick={() => setGateway(gw.id)}
                className={`rounded-xl border px-3.5 py-2.5 text-left text-[15px] font-medium transition-colors ${
                  gateway === gw.id
                    ? "border-[#D4FF3F] bg-[#D4FF3F]/10 text-[#F3EFE6]"
                    : "border-[#F3EFE6]/12 bg-[#0B0B0C] text-[#C9C5BA] hover:text-[#F3EFE6]"
                }`}
              >
                {gw.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#F3EFE6]/10 pt-3 text-[15px] text-[#C9C5BA]">
            <span>{selectedCourse.title}</span>
            <span className="font-medium text-[#F3EFE6]">
              {selectedCourse.priceDisplay}
            </span>
          </div>
        </fieldset>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-[15px] text-red-200"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <p className="flex items-center gap-2 text-[15px] text-[#C9C5BA]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4FF3F]" aria-hidden="true" />
          <span>{selectedCourse.refundLine}</span>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D4FF3F] px-7 py-3.5 text-[15px] font-semibold text-[#0B0B0C] transition-transform hover:scale-[1.02] disabled:opacity-60"
        >
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {submitting
              ? "Submitting..."
              : isCohortOpen
              ? `Enroll · ${gateway === "razorpay" ? "Razorpay" : "Stripe"}`
              : "Join waitlist"}
          </span>
        </button>
      </div>
    </form>
  );
}
