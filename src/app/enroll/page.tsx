import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { EnrollmentForm } from "@/components/enrollment/EnrollmentForm";

export const metadata: Metadata = {
  title: `Enroll — ${ACADEMY_CONFIG.brand.fullName}`,
  description:
    "Reserve your seat in AI Essentials or AI Mastery at YouVo AI Academy.",
};

async function EnrollContent({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const params = await searchParams;
  const initialCourse: CourseId =
    params.course === "mastery" ? "mastery" : "essentials";

  return <EnrollmentForm initialCourseId={initialCourse} />;
}

export default function EnrollPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#0B0B0C] px-5 py-12 text-[#F3EFE6] sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#F3EFE6]/16 px-4 py-2 font-mono text-xs text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to {ACADEMY_CONFIG.brand.fullName}
        </Link>

        <header className="mt-8 border-b border-[#F3EFE6]/12 pb-6">
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#D4FF3F]">
            COHORT ENROLLMENT
          </span>
          <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-6xl">
            Join the next <em className="italic">cohort.</em>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A8A298] sm:text-base">
            Complete your registration below. Razorpay and Stripe placeholders
            are ready for your live credentials.
          </p>
        </header>

        <main id="main-content" className="mt-8">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#F3EFE6]/12 bg-[#141417] p-8 font-mono text-xs text-[#A8A298]">
                Loading enrollment options...
              </div>
            }
          >
            <EnrollContent searchParams={searchParams} />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
