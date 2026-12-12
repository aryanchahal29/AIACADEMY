import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { EnrollmentForm } from "@/components/enrollment/EnrollmentForm";

export const metadata: Metadata = {
  title: `Enroll — ${ACADEMY_CONFIG.brand.fullName}`,
  description:
    "Enroll in AI Essentials or AI Mastery at YouVo AI Academy.",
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
  const isOpen = ACADEMY_CONFIG.cohort.isOpen;

  return (
    <div className="theme-dark min-h-screen bg-[#0B0B0C] py-[var(--space-64)] text-[#F3EFE6]">
      <div className="youvo-container">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/"
            className="type-ui-strong inline-flex items-center gap-2 rounded-full border border-[#F3EFE6]/16 px-4 py-2 text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to {ACADEMY_CONFIG.brand.fullName}
          </Link>

          <header className="mt-8 border-b border-[#F3EFE6]/12 pb-6">
            <span className="type-label text-[#D4FF3F]">
              {isOpen ? "Cohort enrollment" : "Cohort waitlist"}
            </span>
            <h1 className="type-display-l mt-2">
              {isOpen ? (
                <>
                  Enroll in the next <em className="italic">cohort.</em>
                </>
              ) : (
                <>
                  Join the <em className="italic">waitlist.</em>
                </>
              )}
            </h1>
            <p className="type-lead mt-3 max-w-xl text-[#C9C5BA]">
              {isOpen
                ? "Pick your course and enter your details below."
                : "Both cohorts are currently full. Leave your details and I'll notify you when the next dates open."}
            </p>
          </header>

          <main id="main-content" className="mt-8">
            <Suspense
              fallback={
                <div className="type-meta rounded-2xl border border-[#F3EFE6]/12 bg-[#141417] p-8 text-[#B5B1A6]">
                  Loading enrollment options...
                </div>
              }
            >
              <EnrollContent searchParams={searchParams} />
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}
