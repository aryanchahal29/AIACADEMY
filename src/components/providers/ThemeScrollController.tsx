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

export interface HeroPointerDragState {
  pointerX: number;
  pointerY: number;
  dragRotY: number;
  dragRotX: number;
  isDragging: boolean;
}

export interface ScrollTelemetryContextValue {
  heroProgressRef: MutableRefObject<number>;
  approachProgressRef: MutableRefObject<number>;
  coursesProgressRef: MutableRefObject<number>;
  curriculumProgressRef: MutableRefObject<number>;
  methodProgressRef: MutableRefObject<number>;
  finalCtaProgressRef: MutableRefObject<number>;
  themeProgressRef: MutableRefObject<number>;
  pageProgressRef: MutableRefObject<number>;
  heroPointerRef: MutableRefObject<HeroPointerDragState>;
}

const ScrollTelemetryContext =
  createContext<ScrollTelemetryContextValue | null>(null);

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

  // Background: Ink #0B0B0C (11,11,12) <-> Ivory #F3EFE6 (243,239,230)
  const bg = lerpRgb([11, 11, 12], [243, 239, 230], t);
  // Primary body text: Ivory #F3EFE6 (243,239,230) <-> #2A2823 (42,40,35)
  const fg = lerpRgb([243, 239, 230], [42, 40, 35], t);
  // Secondary text: #C9C5BA (201,197,186) <-> #4A463F (74,70,63)
  const muted = lerpRgb([201, 197, 186], [74, 70, 63], t);
  // Mono labels: #B5B1A6 (181,177,166) <-> #5B574E (91,87,78)
  const label = lerpRgb([181, 177, 166], [91, 87, 78], t);
  // Card surface: #141417 <-> #ECE6DA
  const card = lerpRgb([20, 20, 23], [236, 230, 218], t);
  // Elevated card: #19191D <-> #FAF7F0
  const cardElevated = lerpRgb([25, 25, 29], [250, 247, 240], t);

  const borderR = Math.round(lerp(243, 11, t));
  const borderG = Math.round(lerp(239, 11, t));
  const borderB = Math.round(lerp(230, 12, t));
  const border = `rgba(${borderR}, ${borderG}, ${borderB}, 0.16)`;
  const navBorder = `rgba(${borderR}, ${borderG}, ${borderB}, 0.18)`;

  const navR = Math.round(lerp(14, 247, t));
  const navG = Math.round(lerp(14, 244, t));
  const navB = Math.round(lerp(17, 237, t));
  const navBg = `rgba(${navR}, ${navG}, ${navB}, 0.94)`;

  root.style.setProperty("--theme-progress", t.toFixed(4));
  root.style.setProperty("--surface-bg", bg);
  root.style.setProperty("--surface-fg", fg);
  root.style.setProperty("--surface-muted", muted);
  root.style.setProperty("--surface-label", label);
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
  const approachProgressRef = useRef(0);
  const coursesProgressRef = useRef(0);
  const curriculumProgressRef = useRef(0);
  const methodProgressRef = useRef(0);
  const finalCtaProgressRef = useRef(0);
  const themeProgressRef = useRef(0);
  const pageProgressRef = useRef(0);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);

  const heroPointerRef = useRef<HeroPointerDragState>({
    pointerX: 0,
    pointerY: 0,
    dragRotY: 0,
    dragRotX: 0,
    isDragging: false,
  });

  useEffect(() => {
    applyThemeTokens(0);

    let whyTrigger: ScrollTrigger | null = null;
    let exitTrigger: ScrollTrigger | null = null;

    const syncTheme = () => {
      const enterProgress = whyTrigger ? whyTrigger.progress : 0;
      const exitProgress = exitTrigger ? exitTrigger.progress : 0;
      const combined = Math.max(
        0,
        Math.min(1, enterProgress * (1 - exitProgress))
      );
      themeProgressRef.current = combined;
      applyThemeTokens(combined);
    };

    const ctx = gsap.context(() => {
      const heroEl = document.getElementById("hero-section");
      const whyEl = document.getElementById("why-youvo");
      const coursesEl = document.getElementById("courses");
      const curriculumEl = document.getElementById("curriculum");
      const methodEl = document.getElementById("method");
      const finalCtaEl = document.getElementById("final-cta");

      // Top Volt scroll progress bar across the full document
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          pageProgressRef.current = self.progress;
          if (scrollBarRef.current) {
            scrollBarRef.current.style.transform = `scaleX(${self.progress.toFixed(
              4
            )})`;
          }
        },
      });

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
          onUpdate: (self) => {
            approachProgressRef.current = self.progress;
            syncTheme();
          },
          onRefresh: (self) => {
            approachProgressRef.current = self.progress;
            syncTheme();
          },
        });
      }

      if (coursesEl) {
        ScrollTrigger.create({
          trigger: coursesEl,
          start: "top 75%",
          end: "bottom 35%",
          scrub: true,
          onUpdate: (self) => {
            coursesProgressRef.current = self.progress;
          },
          onRefresh: (self) => {
            coursesProgressRef.current = self.progress;
          },
        });
      }

      if (curriculumEl) {
        ScrollTrigger.create({
          trigger: curriculumEl,
          start: "top 75%",
          end: "bottom 30%",
          scrub: true,
          onUpdate: (self) => {
            curriculumProgressRef.current = self.progress;
          },
          onRefresh: (self) => {
            curriculumProgressRef.current = self.progress;
          },
        });
      }

      if (methodEl) {
        ScrollTrigger.create({
          trigger: methodEl,
          start: "top 65%",
          end: "bottom 35%",
          scrub: true,
          onUpdate: (self) => {
            methodProgressRef.current = self.progress;
          },
          onRefresh: (self) => {
            methodProgressRef.current = self.progress;
          },
        });
      }

      if (finalCtaEl) {
        exitTrigger = ScrollTrigger.create({
          trigger: finalCtaEl,
          start: "top 88%",
          end: "top 42%",
          scrub: true,
          onUpdate: (self) => {
            finalCtaProgressRef.current = self.progress;
            syncTheme();
          },
          onRefresh: (self) => {
            finalCtaProgressRef.current = self.progress;
            syncTheme();
          },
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
      value={{
        heroProgressRef,
        approachProgressRef,
        coursesProgressRef,
        curriculumProgressRef,
        methodProgressRef,
        finalCtaProgressRef,
        themeProgressRef,
        pageProgressRef,
        heroPointerRef,
      }}
    >
      {/* Thin Volt scroll-progress line fixed at very top of page */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-[70] h-[2px] bg-transparent"
      >
        <div
          ref={scrollBarRef}
          className="h-full w-full origin-left scale-x-0 bg-[#D4FF3F]"
        />
      </div>

      {children}
    </ScrollTelemetryContext.Provider>
  );
}
