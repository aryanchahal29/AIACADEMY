"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import {
  submitEnrollment,
  type EnrollmentResponse,
  type PaymentGateway,
} from "@/lib/payments";

interface EnrollmentFormProps {
  initialCourseId?: CourseId;
  onDone?: () => void;
}

export function EnrollmentForm({
  initialCourseId = "essentials",
  onDone,
}: EnrollmentFormProps) {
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
      const result = await submitEnrollment({
        fullName,
        email,
        phone,
        courseId,
        gateway,
        goalNote,
      });

      // Production Razorpay/Stripe hooks:
      // if (result.checkoutUrl) window.location.assign(result.checkoutUrl);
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
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#D4FF3F] uppercase">
              Enrollment Initialized • {confirmation.referenceId}
            </span>
            <h3 className="mt-1 font-serif text-3xl text-[#F3EFE6]">
              You&apos;re on the roster, {fullName.split(" ")[0]}.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A8A298]">
              {confirmation.message}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-[#F3EFE6]/12 bg-[#121215] p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-mono text-[10px] tracking-widest text-[#A8A298] uppercase">
              Course
            </dt>
            <dd className="mt-1 font-medium text-[#F3EFE6]">
              {selectedCourse.number} — {selectedCourse.title}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] tracking-widest text-[#A8A298] uppercase">
              Gateway Selected
            </dt>
            <dd className="mt-1 font-medium text-[#F3EFE6] capitalize">
              {confirmation.gateway} ({confirmation.mode})
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] tracking-widest text-[#A8A298] uppercase">
              Email
            </dt>
            <dd className="mt-1 text-[#F3EFE6]">{email}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] tracking-widest text-[#A8A298] uppercase">
              Phone
            </dt>
            <dd className="mt-1 text-[#F3EFE6]">{phone}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="rounded-full border border-[#F3EFE6]/20 px-5 py-2.5 text-xs font-medium text-[#F3EFE6] hover:border-[#D4FF3F]"
          >
            Edit details
          </button>
          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="rounded-full bg-[#D4FF3F] px-6 py-2.5 text-sm font-semibold text-[#0B0B0C]"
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
        <legend className="font-mono text-[10px] tracking-[0.2em] text-[#A8A298] uppercase">
          01. Select Track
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
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-[10px] tracking-widest text-[#A8A298]">
                    COURSE {course.number}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      active
                        ? "bg-[#D4FF3F] text-[#0B0B0C]"
                        : "bg-[#F3EFE6]/10 text-[#F3EFE6]"
                    }`}
                  >
                    {course.badge}
                  </span>
                </div>
                <span className="mt-2 font-serif text-2xl text-[#F3EFE6]">
                  {course.title}
                </span>
                <span className="mt-1 font-mono text-xs text-[#A8A298]">
                  {course.priceDisplay}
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
            className="block font-mono text-[10px] tracking-[0.18em] text-[#A8A298] uppercase"
          >
            Full Name *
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
            className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-sm text-[#F3EFE6] placeholder:text-[#A8A298]/50 focus:border-[#D4FF3F] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="enroll-email"
            className="block font-mono text-[10px] tracking-[0.18em] text-[#A8A298] uppercase"
          >
            Email Address *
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
            className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-sm text-[#F3EFE6] placeholder:text-[#A8A298]/50 focus:border-[#D4FF3F] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="enroll-phone"
            className="block font-mono text-[10px] tracking-[0.18em] text-[#A8A298] uppercase"
          >
            Phone / WhatsApp *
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
            className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-sm text-[#F3EFE6] placeholder:text-[#A8A298]/50 focus:border-[#D4FF3F] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="enroll-goal"
            className="block font-mono text-[10px] tracking-[0.18em] text-[#A8A298] uppercase"
          >
            What do you want to build or automate? (Optional)
          </label>
          <input
            id="enroll-goal"
            name="goalNote"
            type="text"
            value={goalNote}
            onChange={(e) => setGoalNote(e.target.value)}
            placeholder="e.g., Internal research bot, client workflow, RAG product..."
            className="mt-1.5 w-full rounded-xl border border-[#F3EFE6]/16 bg-[#141417] px-4 py-3 text-sm text-[#F3EFE6] placeholder:text-[#A8A298]/50 focus:border-[#D4FF3F] focus:outline-none"
          />
        </div>
      </div>

      {/* Payment Gateway Selector (Razorpay / Stripe-Ready) */}
      <fieldset className="rounded-2xl border border-[#F3EFE6]/14 bg-[#121215] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#A8A298] uppercase">
            <CreditCard className="h-3.5 w-3.5 text-[#D4FF3F]" aria-hidden="true" />
            <span>02. Payment Gateway (Razorpay / Stripe Ready)</span>
          </legend>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#D4FF3F]">
            <Lock className="h-3 w-3" aria-hidden="true" />
            SANDBOX STUB
          </span>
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
              className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                gateway === gw.id
                  ? "border-[#D4FF3F] bg-[#D4FF3F]/10 text-[#F3EFE6]"
                  : "border-[#F3EFE6]/12 bg-[#0B0B0C] text-[#A8A298] hover:text-[#F3EFE6]"
              }`}
            >
              {gw.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#F3EFE6]/10 pt-3 text-xs text-[#A8A298]">
          <span>
            Due now ({selectedCourse.title})
          </span>
          <span className="font-mono text-sm font-semibold text-[#F3EFE6]">
            {gateway === "razorpay"
              ? `₹${selectedCourse.priceInr.toLocaleString("en-IN")} [Placeholder]`
              : `$${selectedCourse.priceUsd} USD [Placeholder]`}
          </span>
        </div>
      </fieldset>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-xs text-red-200"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <p className="flex items-center gap-2 font-mono text-[11px] text-[#A8A298]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4FF3F]" aria-hidden="true" />
          <span>Ready to wire live keys in src/app/api/enroll/route.ts</span>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D4FF3F] px-7 py-3.5 text-sm font-semibold text-[#0B0B0C] transition-transform hover:scale-[1.02] disabled:opacity-60"
        >
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {submitting
              ? "Processing..."
              : `Continue to ${gateway === "razorpay" ? "Razorpay" : "Stripe"}`}
          </span>
        </button>
      </div>
    </form>
  );
}
