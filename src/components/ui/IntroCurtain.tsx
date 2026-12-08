"use client";

import { useEffect, useRef, useState } from "react";
import { ACADEMY_CONFIG } from "@/config/academy";

/**
 * Page-load intro (~1.2s):
 * Ink screen -> YouVo wordmark enters -> Volt line sweeps -> curtain lifts.
 * Skipped automatically on repeat visits (sessionStorage) and prefers-reduced-motion.
 */
export function IntroCurtain({ onComplete }: { onComplete?: () => void }) {
  const [phase, setPhase] = useState<"idle" | "active" | "lifting" | "done">(
    "idle"
  );
  const completeRef = useRef(onComplete);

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
      completeRef.current?.();
      return;
    }

    try {
      window.sessionStorage.setItem("youvo_intro_seen", "1");
    } catch {
      // ignore storage failure
    }

    const t0 = window.setTimeout(() => setPhase("active"), 10);
    const t1 = window.setTimeout(() => setPhase("lifting"), 780);
    const t2 = window.setTimeout(() => {
      setPhase("done");
      completeRef.current?.();
    }, 1220);

    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0B0B0C] text-[#F3EFE6] transition-transform duration-[440ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === "lifting" ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="flex flex-col items-center gap-4 px-6">
        <div className="flex items-baseline gap-3">
          <span className="font-serif text-5xl tracking-[-0.015em] text-[#F3EFE6] sm:text-6xl">
            {ACADEMY_CONFIG.brand.name}
          </span>
          <span className="youvo-mono text-[#D4FF3F]">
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
