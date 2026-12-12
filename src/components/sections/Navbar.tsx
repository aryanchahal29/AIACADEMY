"use client";

import React, { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { trackEvent } from "@/lib/analytics";

gsap.registerPlugin(ScrollTrigger);

interface NavbarProps {
  onEnroll: (courseId?: CourseId, source?: string) => void;
}

export function Navbar({ onEnroll }: NavbarProps) {
  const { scrollTo } = useSmoothScroll();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Compact nav pill slightly with stronger blur once scrolled past hero
  useEffect(() => {
    const heroEl = document.getElementById("hero-section");
    if (!heroEl) return;

    const st = ScrollTrigger.create({
      trigger: heroEl,
      start: "bottom 120px",
      onEnter: () => setIsCompact(true),
      onLeaveBack: () => setIsCompact(false),
      onRefresh: (self) => setIsCompact(self.progress >= 1),
    });

    return () => st.kill();
  }, []);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    scrollTo(href);
  };

  const ctaLabel = ACADEMY_CONFIG.cohort.isOpen
    ? ACADEMY_CONFIG.nav.ctaLabel
    : ACADEMY_CONFIG.nav.waitlistLabel;

  return (
    <header className="academy-nav fixed top-[var(--space-16)] right-0 left-0 z-50">
      <div className="youvo-container">
        <nav
          id="academy-nav"
          aria-label="Primary navigation"
          style={{
            backgroundColor: "var(--nav-bg)",
            color: "var(--nav-fg)",
            borderColor: "var(--nav-border)",
          }}
          className={`academy-nav-pill flex items-center justify-between gap-1 rounded-full border ${
            isCompact
              ? "min-h-[52px] px-1.5 py-[4px] shadow-[0_12px_36px_rgba(0,0,0,0.22)] backdrop-blur-2xl min-[400px]:px-[var(--space-12)] sm:px-[var(--space-20)]"
              : "min-h-[var(--nav-height)] px-1.5 py-[var(--space-8)] shadow-[0_8px_28px_rgba(0,0,0,0.12)] backdrop-blur-xl min-[400px]:px-[var(--space-16)] sm:px-[var(--space-24)]"
          }`}
        >
          {/* Brand Lockup */}
          <a
            href="#hero-section"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("#hero-section");
            }}
            className="flex shrink-0 items-baseline gap-1 rounded-full px-0.5 py-[var(--space-4)] min-[400px]:gap-[var(--space-8)] min-[400px]:px-[var(--space-8)]"
          >
            <span className="font-sans text-[20px] font-semibold leading-none tracking-[-0.02em]">
              {ACADEMY_CONFIG.brand.name}
            </span>
            <span className="youvo-mono whitespace-nowrap opacity-90">
              {ACADEMY_CONFIG.brand.subname}
            </span>
          </a>

          {/* Desktop Links with CSS sliding underline */}
          <ul className="hidden items-center gap-[var(--space-8)] lg:flex">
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
          <div className="flex shrink-0 items-center gap-1 min-[400px]:gap-[var(--space-8)]">
            <MagneticButton
              onClick={() => {
                trackEvent("cta_click", { location: "navbar", label: ctaLabel });
                onEnroll("essentials", "navbar");
              }}
              wipeVariant="ink"
              className={`inline-flex items-center rounded-full bg-[#D4FF3F] px-2.5 text-[15px] font-semibold text-[#0B0B0C] transition-[padding] duration-300 min-[400px]:px-[var(--space-24)] ${
                isCompact ? "py-[var(--space-8)]" : "py-[var(--space-12)]"
              }`}
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight
                className="hidden h-4 w-4 min-[400px]:block"
                aria-hidden="true"
              />
            </MagneticButton>

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? "academy-mobile-menu" : undefined}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-current/20 lg:hidden"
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
            id="academy-mobile-menu"
            data-lenis-prevent
            style={{
              backgroundColor: "var(--nav-bg)",
              color: "var(--nav-fg)",
              borderColor: "var(--nav-border)",
            }}
            className="academy-nav-surface mt-[var(--space-8)] max-h-[calc(100dvh-var(--nav-h)-var(--space-24))] overflow-y-auto overscroll-contain rounded-[var(--radius-panel)] border p-[var(--space-16)] shadow-xl backdrop-blur-xl lg:hidden"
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
