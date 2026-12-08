"use client";

import React, { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";

interface NavbarProps {
  onEnroll: (courseId?: CourseId) => void;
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

  return (
    <header className="fixed top-4 right-0 left-0 z-50 px-4 sm:px-6">
      <nav
        aria-label="Primary navigation"
        style={{
          backgroundColor: "var(--nav-bg)",
          color: "var(--nav-fg)",
          borderColor: "var(--nav-border)",
        }}
        className="mx-auto flex max-w-4xl items-center justify-between rounded-full border px-4 py-2 backdrop-blur-md transition-colors duration-200 sm:px-5"
      >
        {/* Brand Lockup */}
        <a
          href="#hero-section"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("#hero-section");
          }}
          className="flex items-baseline gap-2 rounded-full px-2 py-1 focus-visible:outline-none"
        >
          <span className="font-serif text-2xl leading-none tracking-tight">
            {ACADEMY_CONFIG.brand.name}
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] opacity-70">
            {ACADEMY_CONFIG.brand.subname}
          </span>
        </a>

        {/* Desktop Links */}
        <ul className="hidden items-center gap-1 md:flex">
          {ACADEMY_CONFIG.nav.links.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide opacity-80 transition-opacity hover:opacity-100"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <MagneticButton
            onClick={() => onEnroll("essentials")}
            cursorLabel="Enroll"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D4FF3F] px-4 py-2 text-xs font-semibold tracking-wide text-[#0B0B0C] transition-transform hover:scale-[1.03]"
          >
            <span>{ACADEMY_CONFIG.nav.ctaLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </MagneticButton>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-current/20 md:hidden"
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
          className="mx-auto mt-2 max-w-4xl rounded-3xl border p-4 backdrop-blur-md md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {ACADEMY_CONFIG.nav.links.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href);
                  }}
                  className="block rounded-xl px-4 py-3 text-sm font-medium transition-colors hover:bg-current/5"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
