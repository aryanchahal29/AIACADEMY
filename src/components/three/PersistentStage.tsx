"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useScrollTelemetry } from "@/components/providers/ThemeScrollController";
import { useCanRender3D } from "@/lib/webglCapability";

const PersistentSceneCanvas = dynamic(
  () => import("./PersistentSceneCanvas"),
  { ssr: false }
);

export function PersistentStage() {
  const canRender3D = useCanRender3D();
  const [afterFirstPaint, setAfterFirstPaint] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { heroProgressRef, coursesProgressRef, finalCtaProgressRef } =
    useScrollTelemetry();

  useEffect(() => {
    if (!canRender3D) return;
    let cancelled = false;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const mount = () => {
      if (!cancelled) setAfterFirstPaint(true);
    };

    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(mount, { timeout: 220 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }

    const tid = window.setTimeout(mount, 90);
    return () => {
      cancelled = true;
      window.clearTimeout(tid);
    };
  }, [canRender3D]);

  // Only reveal ambient middle-section stage when Courses..Method are active
  useEffect(() => {
    if (!afterFirstPaint) return;
    let rafId = 0;

    const updateOpacity = () => {
      const el = containerRef.current;
      if (el) {
        const hp = heroProgressRef.current;
        const cp = coursesProgressRef.current;
        const fp = finalCtaProgressRef.current;
        const activeMid = Math.min(1, Math.max(0, (hp - 0.55) * 3, cp * 2));
        const fadeEnd = 1 - Math.min(1, fp * 2.5);
        const opacity = activeMid * fadeEnd * 0.24;
        el.style.opacity = opacity.toFixed(3);
      }
      rafId = window.requestAnimationFrame(updateOpacity);
    };

    rafId = window.requestAnimationFrame(updateOpacity);
    return () => window.cancelAnimationFrame(rafId);
  }, [afterFirstPaint, coursesProgressRef, finalCtaProgressRef, heroProgressRef]);

  if (!canRender3D || !afterFirstPaint) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{ top: "calc(var(--nav-h) + 24px)", opacity: 0 }}
      className="pointer-events-none fixed right-0 bottom-0 left-0 z-0 overflow-hidden"
    >
      <PersistentSceneCanvas />
    </div>
  );
}
