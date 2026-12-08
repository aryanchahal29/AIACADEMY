import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ACADEMY_CONFIG } from "@/config/academy";

interface LegalPageShellProps {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}

export function LegalPageShell({
  eyebrow,
  title,
  children,
}: LegalPageShellProps) {
  return (
    <div className="theme-light min-h-screen bg-[#F3EFE6] py-[var(--space-64)] text-[#0B0B0C]">
      <div className="youvo-container">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#0B0B0C]/20 px-4 py-2 text-[15px] font-medium text-[#0B0B0C] transition-colors hover:bg-[#0B0B0C] hover:text-[#F3EFE6]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to {ACADEMY_CONFIG.brand.fullName}
          </Link>

          <header className="mt-8 border-b border-[#0B0B0C]/14 pb-6">
            <span className="youvo-mono text-[#5B574E]">{eyebrow}</span>
            <h1 className="mt-2 font-serif text-4xl tracking-[-0.015em] text-[#0B0B0C] sm:text-5xl">
              {title}
            </h1>
            <p className="mt-2 text-[15px] text-[#5B574E]">
              Last updated: {ACADEMY_CONFIG.legal.lastUpdated}
            </p>
          </header>

          <main
            id="main-content"
            className="mt-8 space-y-6 text-[18px] leading-[1.6] text-[#2A2823]"
          >
            {children}
          </main>

          <footer className="mt-14 flex flex-wrap gap-6 border-t border-[#0B0B0C]/14 pt-6 text-[15px] text-[#4A463F]">
            <Link href="/privacy" className="hover:text-[#0B0B0C]">
              Privacy policy
            </Link>
            <Link href="/terms" className="hover:text-[#0B0B0C]">
              Terms
            </Link>
            <Link href="/refund" className="hover:text-[#0B0B0C]">
              Refund policy
            </Link>
            <a
              href={`mailto:${ACADEMY_CONFIG.brand.contactEmail}`}
              className="hover:text-[#0B0B0C]"
            >
              {ACADEMY_CONFIG.brand.contactEmail}
            </a>
          </footer>
        </div>
      </div>
    </div>
  );
}
