"use client";

import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import { ACADEMY_CONFIG, resolveWhatsappUrl } from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

function SocialIcon({
  name,
}: {
  name: "twitter" | "linkedin" | "youtube" | "github";
}) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-4 w-4",
    "aria-hidden": true as const,
  };

  switch (name) {
    case "twitter":
      return (
        <svg {...props}>
          <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
          <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...props}>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...props}>
          <rect width="20" height="14" x="2" y="5" rx="4" />
          <polygon points="10,9 15,12 10,15" fill="currentColor" stroke="none" />
        </svg>
      );
    case "github":
      return (
        <svg {...props}>
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
  }
}

export function Footer() {
  const { scrollTo } = useSmoothScroll();
  const whatsappUrl = resolveWhatsappUrl(ACADEMY_CONFIG.brand.whatsappUrl);

  return (
    <footer
      data-theme="dark"
      className="theme-dark relative z-30 bg-[#0B0B0C] pb-[var(--space-96)] text-[#F3EFE6] md:pb-[var(--space-64)]"
    >
      <div className="youvo-container">
        <div className="border-t border-[#F3EFE6]/14 pt-[var(--space-64)]">
        <div className="grid grid-cols-1 gap-[var(--space-32)] md:grid-cols-12 md:gap-[var(--space-24)]">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-baseline gap-[var(--space-12)]">
              <span className="type-title-l">
                {ACADEMY_CONFIG.brand.name}
              </span>
              <span className="type-label text-[#D4FF3F]">
                {ACADEMY_CONFIG.brand.subname}
              </span>
            </div>
            <p className="type-body mt-[var(--space-16)] max-w-sm text-[#C9C5BA]">
              {ACADEMY_CONFIG.brand.tagline}
            </p>

            <div className="mt-[var(--space-24)] flex flex-col items-start gap-[var(--space-12)]">
              <a
                href={`mailto:${ACADEMY_CONFIG.brand.contactEmail}`}
                className="type-ui inline-flex items-center gap-[var(--space-8)] text-[#F3EFE6] underline decoration-[#F3EFE6]/30 underline-offset-4 transition-colors hover:text-[#D4FF3F]"
              >
                <Mail className="h-4 w-4 text-[#D4FF3F]" aria-hidden="true" />
                <span>{ACADEMY_CONFIG.brand.contactEmail}</span>
              </a>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="type-ui inline-flex items-center gap-[var(--space-8)] text-[#F3EFE6] underline decoration-[#F3EFE6]/30 underline-offset-4 transition-colors hover:text-[#D4FF3F]"
                >
                  <MessageCircle
                    className="h-4 w-4 text-[#D4FF3F]"
                    aria-hidden="true"
                  />
                  <span>Ask on WhatsApp</span>
                </a>
              )}
            </div>
          </div>

          {/* Navigation & Policies */}
          <div className="md:col-span-4">
            <p className="type-label text-[#B5B1A6]">Links</p>
            <ul className="type-ui mt-[var(--space-16)] grid grid-cols-2 gap-y-[var(--space-12)]">
              {ACADEMY_CONFIG.nav.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(link.href);
                    }}
                    className="text-[#F3EFE6]/90 transition-colors hover:text-[#D4FF3F]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/enroll"
                  className="text-[#D4FF3F] transition-opacity hover:opacity-80"
                >
                  Enroll
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-[#F3EFE6]/90 transition-colors hover:text-[#D4FF3F]"
                >
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-[#F3EFE6]/90 transition-colors hover:text-[#D4FF3F]"
                >
                  Terms
                </Link>
              </li>
              <li>
                <Link
                  href="/refund"
                  className="text-[#F3EFE6]/90 transition-colors hover:text-[#D4FF3F]"
                >
                  Refund policy
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${ACADEMY_CONFIG.brand.contactEmail}`}
                  className="text-[#F3EFE6]/90 transition-colors hover:text-[#D4FF3F]"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div className="md:col-span-3">
            <p className="type-label text-[#B5B1A6]">Connect</p>
            <div className="mt-[var(--space-16)] flex flex-wrap gap-[var(--space-12)]">
              {ACADEMY_CONFIG.footer.socials.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={item.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F3EFE6]/16 text-[#F3EFE6]/90 transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
                >
                  <SocialIcon name={item.iconName} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="type-meta mt-[var(--space-48)] flex flex-col items-start justify-between gap-[var(--space-16)] border-t border-[#F3EFE6]/12 pt-[var(--space-24)] text-[#B5B1A6] sm:flex-row sm:items-center">
          <p>
            &copy; {ACADEMY_CONFIG.brand.copyrightYear}{" "}
            {ACADEMY_CONFIG.brand.fullName}. All rights reserved.
          </p>
          <p>Where power meets intelligence</p>
        </div>
        <p className="type-meta mt-[var(--space-12)] text-[#B5B1A6]">
          Product names and logos belong to their respective owners. YouVo AI Academy is not affiliated with them. Logos via Simple Icons and Lobe Icons.
        </p>
        </div>
      </div>
    </footer>
  );
}
