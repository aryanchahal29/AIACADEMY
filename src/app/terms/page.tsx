import type { Metadata } from "next";
import { ACADEMY_CONFIG, IS_DRAFT_MODE } from "@/config/academy";
import { LegalPageShell } from "@/components/legal/LegalPageShell";

export const metadata: Metadata = {
  title: `Terms — ${ACADEMY_CONFIG.brand.fullName}`,
};

export default function TermsPage() {
  return (
    <LegalPageShell eyebrow="Policy" title="Terms of enrollment">
      <section className="space-y-2">
        <h2 className="font-sans text-xl font-medium text-[#0B0B0C]">
          1. Course access
        </h2>
        <p>
          Enrollment grants one individual access to the selected live cohort,
          session recordings, templates, and cohort community channels. Do not
          redistribute or resell course recordings or templates outside your
          seat.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sans text-xl font-medium text-[#0B0B0C]">
          2. Conduct
        </h2>
        <p>
          Respect other learners during live sessions and in the community
          group. I reserve the right to remove anyone engaging in harassment or
          spam.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sans text-xl font-medium text-[#0B0B0C]">
          3. Questions and support
        </h2>
        <p>
          {IS_DRAFT_MODE &&
            "[Draft note: add registered business name, city, and governing law here.] "}
          For any enrollment or policy questions regarding{" "}
          {ACADEMY_CONFIG.legal.entityName}, write to{" "}
          <a
            href={`mailto:${ACADEMY_CONFIG.brand.contactEmail}`}
            className="underline"
          >
            {ACADEMY_CONFIG.brand.contactEmail}
          </a>
          .
        </p>
      </section>
    </LegalPageShell>
  );
}
