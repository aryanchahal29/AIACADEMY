import type { Metadata } from "next";
import { ACADEMY_CONFIG, IS_DRAFT_MODE } from "@/config/academy";
import { LegalPageShell } from "@/components/legal/LegalPageShell";

export const metadata: Metadata = {
  title: `Privacy policy — ${ACADEMY_CONFIG.brand.fullName}`,
};

export default function PrivacyPage() {
  return (
    <LegalPageShell eyebrow="Policy" title="Privacy policy">
      <section className="space-y-2">
        <h2 className="font-sans text-xl font-medium text-[#0B0B0C]">
          1. Information I collect
        </h2>
        <p>
          When you enroll, join a waitlist, or message me about a course, I
          collect your name, email address, phone or WhatsApp number, and any
          learning goals you share. Payment details are processed directly by
          Razorpay or Stripe and are never stored on my servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sans text-xl font-medium text-[#0B0B0C]">
          2. How I use it
        </h2>
        <p>
          I use your contact details only to send cohort schedules, session
          links, recordings, assignment feedback, and certificate verification.
          I do not sell or rent your data to third parties.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sans text-xl font-medium text-[#0B0B0C]">
          3. Data requests
        </h2>
        <p>
          To update or delete your contact information from{" "}
          {ACADEMY_CONFIG.legal.entityName} records, email{" "}
          <a
            href={`mailto:${ACADEMY_CONFIG.brand.contactEmail}`}
            className="underline"
          >
            {ACADEMY_CONFIG.brand.contactEmail}
          </a>
          .
          {IS_DRAFT_MODE &&
            " [Draft note: add registered country and legal entity details here.]"}
        </p>
      </section>
    </LegalPageShell>
  );
}
