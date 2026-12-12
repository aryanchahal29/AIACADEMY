"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  type MutableRefObject,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollContextValue {
  scrollTo: (target: string | HTMLElement | number) => void;
  velocityRef: MutableRefObject<number>;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(
  null
);

export function useSmoothScroll() {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) {
    return {
      scrollTo: () => {},
      velocityRef: { current: 0 } as MutableRefObject<number>,
    };
  }
  return ctx;
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const velocityRef = useRef<number>(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const refreshTriggers = () => {
      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };

    if (document.fonts?.ready) {
      void document.fonts.ready.then(refreshTriggers);
    }
    document.fonts?.addEventListener?.("loadingdone", refreshTriggers);
    window.addEventListener("load", refreshTriggers);

    if (prefersReducedMotion) {
      ScrollTrigger.refresh();
      return () => {
        document.fonts?.removeEventListener?.("loadingdone", refreshTriggers);
        window.removeEventListener("load", refreshTriggers);
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
    });

    lenisRef.current = lenis;

    lenis.on("scroll", (e: { velocity?: number }) => {
      ScrollTrigger.update();
      if (typeof e.velocity === "number") {
        velocityRef.current = e.velocity;
      }
    });

    const updateLenis = (time: number, deltaTime: number) => {
      lenis.raf(time * 1000);
      // Frame-rate-independent exponential decay when Lenis isn't actively scrolling
      const dt = Number.isFinite(deltaTime)
        ? Math.min(0.1, Math.max(0, deltaTime / 1000))
        : 1 / 60;
      velocityRef.current *= Math.exp(-dt * 4.5);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      document.fonts?.removeEventListener?.("loadingdone", refreshTriggers);
      window.removeEventListener("load", refreshTriggers);
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = (target: string | HTMLElement | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -88 });
      return;
    }
    if (typeof target === "string") {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: "auto", block: "start" });
    } else if (typeof target === "number") {
      window.scrollTo({ top: target });
    } else {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }
  };

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, velocityRef }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
