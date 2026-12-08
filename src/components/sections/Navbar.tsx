"use client";

import React, { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { trackEvent } from "@/lib/analytics";

interface NavbarProps {
  onEnroll: (courseId?: CourseId, source?: string) => void;
}

export function Navbar({ onEnroll }: NavbarProps) {
  const { scrollTo } = useSmoothScroll();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    scrollTo(href);
  };

  const ctaLabel = ACADEMY_CONFIG.cohort.isOpen
    ? ACADEMY_CONFIG.nav.ctaLabel
    : ACADEMY_CONFIG.nav.waitlistLabel;

  return (
    <header className="fixed top-[var(--space-16)] right-0 left-0 z-50">
      <div className="youvo-container">
        <nav
          aria-label="Primary navigation"
          style={{
            backgroundColor: "var(--nav-bg)",
            color: "var(--nav-fg)",
            borderColor: "var(--nav-border)",
          }}
          className="flex min-h-[var(--nav-height)] items-center justify-between rounded-full border px-[var(--space-16)] py-[var(--space-8)] shadow-[0_8px_28px_rgba(0,0,0,0.12)] backdrop-blur-xl transition-colors duration-200 sm:px-[var(--space-24)]"
        >
          {/* Brand Lockup */}
          <a
            href="#hero-section"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("#hero-section");
            }}
            className="flex items-baseline gap-[var(--space-8)] rounded-full px-[var(--space-8)] py-[var(--space-4)]"
          >
            <span className="font-sans text-[20px] font-semibold leading-none tracking-[-0.02em]">
              {ACADEMY_CONFIG.brand.name}
            </span>
            <span className="youvo-mono opacity-80">
              {ACADEMY_CONFIG.brand.subname}
            </span>
          </a>

          {/* Desktop Links with CSS sliding underline */}
          <ul className="hidden items-center gap-[var(--space-8)] md:flex">
            {ACADEMY_CONFIG.nav.links.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className="relative px-[var(--space-12)] py-[var(--space-8)] text-[15px] font-medium opacity-85 transition-opacity hover:opacity-100 after:absolute after:right-[var(--space-12)] after:bottom-[4px] after:left-[var(--space-12)] after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:after:scale-x-100"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Right CTA */}
          <div className="flex items-center gap-[var(--space-8)]">
            <MagneticButton
              onClick={() => {
                trackEvent("cta_click", { location: "navbar", label: ctaLabel });
                onEnroll("essentials", "navbar");
              }}
              wipeVariant="ink"
              className="inline-flex items-center rounded-full bg-[#D4FF3F] px-[var(--space-24)] py-[var(--space-12)] text-[15px] font-semibold text-[#0B0B0C]"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </MagneticButton>

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-current/20 md:hidden"
            >
              {menuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div
            style={{
              backgroundColor: "var(--nav-bg)",
              color: "var(--nav-fg)",
              borderColor: "var(--nav-border)",
            }}
            className="mt-[var(--space-8)] rounded-[var(--radius-panel)] border p-[var(--space-16)] shadow-xl backdrop-blur-xl md:hidden"
          >
            <ul className="flex flex-col gap-[var(--space-4)]">
              {ACADEMY_CONFIG.nav.links.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.href);
                    }}
                    className="block rounded-[12px] px-[var(--space-16)] py-[var(--space-12)] text-[16px] font-medium transition-colors hover:bg-current/5"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
