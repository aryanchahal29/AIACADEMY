import type { Metadata } from "next";
import { ACADEMY_CONFIG, IS_DRAFT_MODE } from "@/config/academy";
import { LegalPageShell } from "@/components/legal/LegalPageShell";

export const metadata: Metadata = {
  title: `Refund policy — ${ACADEMY_CONFIG.brand.fullName}`,
};

export default function RefundPage() {
  return (
    <LegalPageShell eyebrow="Policy" title="Refund policy">
      <section className="space-y-2">
        <h2 className="font-sans text-xl font-medium text-[#0B0B0C]">
          1. {ACADEMY_CONFIG.legal.refundWindowDays}-day refund window
        </h2>
        <p>
          Every cohort includes a {ACADEMY_CONFIG.legal.refundWindowDays}-day
          refund window from the first live session. If you attend the opening
          sessions and decide the course is not right for you, email{" "}
          <a
            href={`mailto:${ACADEMY_CONFIG.brand.contactEmail}`}
            className="underline"
          >
            {ACADEMY_CONFIG.brand.contactEmail}
          </a>{" "}
          before the window closes for a full refund.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sans text-xl font-medium text-[#0B0B0C]">
          2. Processing time
        </h2>
        <p>
          Approved refunds are sent back to your original payment method
          (Razorpay or Stripe) within 5 to 7 business days, depending on your
          card issuer or bank.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-sans text-xl font-medium text-[#0B0B0C]">
          3. Cohort transfers
        </h2>
        <p>
          If an unexpected emergency prevents you from joining live sessions,
          email{" "}
          <a
            href={`mailto:${ACADEMY_CONFIG.brand.contactEmail}`}
            className="underline"
          >
            {ACADEMY_CONFIG.brand.contactEmail}
          </a>{" "}
          before week two to move your seat to the next cohort.
          {IS_DRAFT_MODE &&
            " [Draft note: adjust transfer policy wording in refund/page.tsx if needed.]"}
        </p>
      </section>
    </LegalPageShell>
  );
}
