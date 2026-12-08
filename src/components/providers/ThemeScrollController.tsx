"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  type MutableRefObject,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollTelemetryContextValue {
  /** Normalized 0..1 scroll progress inside hero section (mutated directly for 60fps R3F) */
  heroProgressRef: MutableRefObject<number>;
  /** Normalized 0..1 global theme progress (0 = dark Power, 1 = ivory Intelligence) */
  themeProgressRef: MutableRefObject<number>;
}

const ScrollTelemetryContext = createContext<ScrollTelemetryContextValue | null>(
  null
);

export function useScrollTelemetry() {
  const ctx = useContext(ScrollTelemetryContext);
  if (!ctx) {
    throw new Error(
      "useScrollTelemetry must be used inside ThemeScrollController"
    );
  }
  return ctx;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpRgb(
  dark: [number, number, number],
  light: [number, number, number],
  t: number
): string {
  const r = Math.round(lerp(dark[0], light[0], t));
  const g = Math.round(lerp(dark[1], light[1], t));
  const b = Math.round(lerp(dark[2], light[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

function applyThemeTokens(progress: number) {
  const t = Math.max(0, Math.min(1, progress));
  const root = document.documentElement;

  // Background: Ink Black #0B0B0C (11,11,12) <-> Ivory #F3EFE6 (243,239,230)
  const bg = lerpRgb([11, 11, 12], [243, 239, 230], t);
  // Foreground: Ivory #F3EFE6 <-> Ink Black #0B0B0C
  const fg = lerpRgb([243, 239, 230], [11, 11, 12], t);
  // Secondary text (WCAG AA >= 6:1 in both endpoints): Stone Dark #A8A298 <-> Stone Light #57534C
  const muted = lerpRgb([168, 162, 152], [87, 83, 76], t);
  // Card surface: #141417 <-> #ECE6DA
  const card = lerpRgb([20, 20, 23], [236, 230, 218], t);
  // Elevated card: #19191D <-> #FAF7F0
  const cardElevated = lerpRgb([25, 25, 29], [250, 247, 240], t);

  // Border rgba
  const borderR = Math.round(lerp(243, 11, t));
  const borderG = Math.round(lerp(239, 11, t));
  const borderB = Math.round(lerp(230, 12, t));
  const border = `rgba(${borderR}, ${borderG}, ${borderB}, 0.14)`;
  const navBorder = `rgba(${borderR}, ${borderG}, ${borderB}, 0.16)`;

  // Adaptive floating nav background
  const navR = Math.round(lerp(15, 248, t));
  const navG = Math.round(lerp(15, 245, t));
  const navB = Math.round(lerp(18, 238, t));
  const navBg = `rgba(${navR}, ${navG}, ${navB}, 0.82)`;

  root.style.setProperty("--theme-progress", t.toFixed(4));
  root.style.setProperty("--surface-bg", bg);
  root.style.setProperty("--surface-fg", fg);
  root.style.setProperty("--surface-muted", muted);
  root.style.setProperty("--surface-border", border);
  root.style.setProperty("--surface-card", card);
  root.style.setProperty("--surface-card-elevated", cardElevated);
  root.style.setProperty("--nav-bg", navBg);
  root.style.setProperty("--nav-fg", fg);
  root.style.setProperty("--nav-border", navBorder);
}

export function ThemeScrollController({
  children,
}: {
  children: React.ReactNode;
}) {
  const heroProgressRef = useRef(0);
  const themeProgressRef = useRef(0);

  useEffect(() => {
    applyThemeTokens(0);

    let whyTrigger: ScrollTrigger | null = null;
    let exitTrigger: ScrollTrigger | null = null;

    const syncTheme = () => {
      const enterProgress = whyTrigger ? whyTrigger.progress : 0;
      const exitProgress = exitTrigger ? exitTrigger.progress : 0;
      // Shift from dark (0) -> light (1) at Why YouVo, and back (1 -> 0) at Final CTA
      const combined = Math.max(0, Math.min(1, enterProgress * (1 - exitProgress)));
      themeProgressRef.current = combined;
      applyThemeTokens(combined);
    };

    const ctx = gsap.context(() => {
      const heroEl = document.getElementById("hero-section");
      const whyEl = document.getElementById("why-youvo");
      const finalCtaEl = document.getElementById("final-cta");

      if (heroEl) {
        ScrollTrigger.create({
          trigger: heroEl,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            heroProgressRef.current = self.progress;
          },
          onRefresh: (self) => {
            heroProgressRef.current = self.progress;
          },
        });
      }

      if (whyEl) {
        whyTrigger = ScrollTrigger.create({
          trigger: whyEl,
          start: "top 90%",
          end: "top 40%",
          scrub: true,
          onUpdate: syncTheme,
          onRefresh: syncTheme,
        });
      }

      if (finalCtaEl) {
        exitTrigger = ScrollTrigger.create({
          trigger: finalCtaEl,
          start: "top 88%",
          end: "top 42%",
          scrub: true,
          onUpdate: syncTheme,
          onRefresh: syncTheme,
        });
      }

      syncTheme();
    });

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <ScrollTelemetryContext.Provider
      value={{ heroProgressRef, themeProgressRef }}
    >
      {children}
    </ScrollTelemetryContext.Provider>
  );
}
