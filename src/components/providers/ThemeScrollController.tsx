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
    const root = document.documentElement;
    const ctx = gsap.context(() => {
      const heroEl = document.getElementById("hero-section");
      const whyEl = document.getElementById("why-youvo");
      const coursesEl = document.getElementById("courses");
      const curriculumEl = document.getElementById("curriculum");
      const methodEl = document.getElementById("method");
      const finalCtaEl = document.getElementById("final-cta");
      const navEl = document.getElementById("academy-nav");

      if (whyEl && finalCtaEl && navEl) {
        const navMidpoint = () => {
          const { top, height } = navEl.getBoundingClientRect();
          return "top " + (top + height / 2) + "px";
        };
        const updateNavTheme = (trigger: ScrollTrigger) => {
          root.dataset.academyNavTheme = trigger.isActive ? "light" : "dark";
        };
        const navTrigger = ScrollTrigger.create({
          trigger: whyEl,
          start: navMidpoint,
          endTrigger: finalCtaEl,
          end: navMidpoint,
          onToggle: updateNavTheme,
          onRefresh: updateNavTheme,
        });
        updateNavTheme(navTrigger);
      }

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
