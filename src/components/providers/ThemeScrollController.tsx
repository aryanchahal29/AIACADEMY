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
  isHovering?: boolean;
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

function getNavCenterY(navEl: HTMLElement | null): number {
  if (!navEl) return 48;
  const rect = navEl.getBoundingClientRect();
  return rect.height > 0 ? Math.round(rect.top + rect.height / 2) : 48;
}

function computeDiscreteNavTheme(
  ivorySheetEl: HTMLElement | null,
  finalCtaEl: HTMLElement | null,
  navEl: HTMLElement | null
): "dark" | "light" {
  if (!ivorySheetEl || !finalCtaEl) return "dark";
  const navCenterY = getNavCenterY(navEl);
  const ivoryTop = ivorySheetEl.getBoundingClientRect().top;
  const finalTop = finalCtaEl.getBoundingClientRect().top;
  return ivoryTop <= navCenterY && finalTop > navCenterY ? "light" : "dark";
}

function applyDiscreteNavTheme(theme: "dark" | "light") {
  const root = document.documentElement;
  if (theme === "light") {
    root.dataset.academyNavTheme = "light";
  } else {
    delete root.dataset.academyNavTheme;
  }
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
    isHovering: false,
  });

  useEffect(() => {
    const root = document.documentElement;
    const heroEl = document.getElementById("hero-section");
    const ivorySheetEl = document.getElementById("ivory-sheet");
    const depthCueEl = document.getElementById("ivory-depth-cue");
    const whyEl = document.getElementById("why-youvo");
    const coursesEl = document.getElementById("courses");
    const curriculumEl = document.getElementById("curriculum");
    const methodEl = document.getElementById("method");
    const finalCtaEl = document.getElementById("final-cta");
    const navEl = document.getElementById("academy-nav");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const setTheme = (theme: "dark" | "light") => {
      themeProgressRef.current = theme === "light" ? 1 : 0;
      applyDiscreteNavTheme(theme);
    };

    setTheme(computeDiscreteNavTheme(ivorySheetEl, finalCtaEl, navEl));

    let onScrollTriggerRefresh: (() => void) | null = null;

    const ctx = gsap.context(() => {
      if (ivorySheetEl && finalCtaEl) {
        const sheetTriggerStart = () => `top ${getNavCenterY(navEl)}px`;

        ScrollTrigger.create({
          trigger: ivorySheetEl,
          start: sheetTriggerStart,
          endTrigger: finalCtaEl,
          end: sheetTriggerStart,
          onEnter: () => setTheme("light"),
          onEnterBack: () => setTheme("light"),
          onLeave: () => setTheme("dark"),
          onLeaveBack: () => setTheme("dark"),
          onRefresh: () => {
            setTheme(computeDiscreteNavTheme(ivorySheetEl, finalCtaEl, navEl));
          },
        });

        onScrollTriggerRefresh = () => {
          setTheme(computeDiscreteNavTheme(ivorySheetEl, finalCtaEl, navEl));
        };
        ScrollTrigger.addEventListener("refresh", onScrollTriggerRefresh);
      }

      // Opacity-only Ink depth cue on ivory sheet underneath rising dark sheet (0% -> 12%)
      if (depthCueEl && finalCtaEl) {
        if (reducedMotion) {
          depthCueEl.style.opacity = "0";
        } else {
          const updateDepthCue = (progress: number) => {
            const op = Math.max(0, Math.min(0.12, progress * 0.12));
            depthCueEl.style.opacity = op.toFixed(4);
          };

          ScrollTrigger.create({
            trigger: finalCtaEl,
            start: "top bottom",
            end: "top 65%",
            scrub: true,
            onUpdate: (self) => updateDepthCue(self.progress),
            onRefresh: (self) => updateDepthCue(self.progress),
          });
        }
      }

      // Top 3px scroll progress bar across the full document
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
        onRefresh: (self) => {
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
        ScrollTrigger.create({
          trigger: whyEl,
          start: "top 90%",
          end: "top 40%",
          scrub: true,
          onUpdate: (self) => {
            approachProgressRef.current = self.progress;
          },
          onRefresh: (self) => {
            approachProgressRef.current = self.progress;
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
        ScrollTrigger.create({
          trigger: finalCtaEl,
          start: "top 88%",
          end: "top 42%",
          scrub: true,
          onUpdate: (self) => {
            finalCtaProgressRef.current = self.progress;
          },
          onRefresh: (self) => {
            finalCtaProgressRef.current = self.progress;
          },
        });
      }
    });

    return () => {
      if (onScrollTriggerRefresh) {
        ScrollTrigger.removeEventListener("refresh", onScrollTriggerRefresh);
      }
      ctx.revert();
      delete root.dataset.academyNavTheme;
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
      {/* 3px scroll-progress line fixed at very top of page (Volt on dark, Ink on light) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-[70] h-[3px] bg-transparent"
      >
        <div
          ref={scrollBarRef}
          style={{ backgroundColor: "var(--scroll-progress-color, #D4FF3F)" }}
          className="academy-progress-fill h-full w-full origin-left scale-x-0"
        />
      </div>

      {children}
    </ScrollTelemetryContext.Provider>
  );
}
