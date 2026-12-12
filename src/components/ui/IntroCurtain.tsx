"use client";

import { useEffect, useRef, useState } from "react";
import { ACADEMY_CONFIG } from "@/config/academy";

interface IntroCurtainProps {
  /** Fired right as the curtain begins lifting so the Hero Orbit can fade & assemble */
  onLiftStart?: () => void;
  onComplete?: () => void;
}

/**
 * Page-load intro (<= 1.2s):
 * Ink screen -> YouVo wordmark draws in -> Volt line sweeps -> curtain lifts -> Orbit fades & assembles.
 * Skipped automatically on repeat visits (sessionStorage) and prefers-reduced-motion.
 * Includes a hard 1.45s timeout fail-safe so content is never blocked > 1.5s.
 */
export function IntroCurtain({ onLiftStart, onComplete }: IntroCurtainProps) {
  const [phase, setPhase] = useState<"idle" | "active" | "lifting" | "done">(
    "idle"
  );
  const liftRef = useRef(onLiftStart);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    liftRef.current = onLiftStart;
  }, [onLiftStart]);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem("youvo_intro_seen") === "1";
    } catch {
      alreadySeen = false;
    }

    if (reduced || alreadySeen) {
      liftRef.current?.();
      completeRef.current?.();
      return;
    }

    const markSeen = () => {
      try {
        window.sessionStorage.setItem("youvo_intro_seen", "1");
      } catch {
        // ignore storage failure
      }
    };

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      markSeen();
      setPhase("done");
      liftRef.current?.();
      completeRef.current?.();
    };

    const t0 = window.requestAnimationFrame(() => setPhase("active"));
    const t1 = window.setTimeout(() => {
      markSeen();
      setPhase("lifting");
      liftRef.current?.();
    }, 860);
    const t2 = window.setTimeout(finish, 1200);
    // Hard fail-safe strictly below 1.5s
    const failSafe = window.setTimeout(finish, 1450);

    return () => {
      window.cancelAnimationFrame(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(failSafe);
    };
  }, []);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0B0B0C] text-[#F3EFE6] transition-transform duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === "lifting" ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="flex flex-col items-center gap-4 px-6">
        <div className="flex items-baseline gap-3 overflow-hidden pb-1">
          <span className="animate-wordmark-draw inline-block font-serif text-5xl tracking-[-0.015em] text-[#F3EFE6] sm:text-6xl">
            {ACADEMY_CONFIG.brand.name}
          </span>
          <span className="animate-wordmark-draw youvo-mono inline-block text-[#D4FF3F] [animation-delay:80ms]">
            {ACADEMY_CONFIG.brand.subname}
          </span>
        </div>
        <div className="h-[2px] w-48 overflow-hidden bg-[#F3EFE6]/15">
          <div className="animate-volt-sweep h-full w-full bg-[#D4FF3F]" />
        </div>
      </div>
    </div>
  );
}
