"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Bot, Layers, Terminal, Workflow } from "lucide-react";
import { ACADEMY_CONFIG, type HeroFloatingCard } from "@/config/academy";
import { useScrollTelemetry } from "@/components/providers/ThemeScrollController";
import { useCanRender3D } from "@/lib/webglCapability";
import type { SatelliteScreenPoint } from "./OrbitScene";

const OrbitCanvas = dynamic(
  () => import("./OrbitScene").then((m) => m.OrbitCanvas),
  { ssr: false }
);

const MAX_DRAG_PITCH_RAD = (20 * Math.PI) / 180; // ±20 degrees vertical limit

function CardIcon({ name }: { name: HeroFloatingCard["iconName"] }) {
  const cls = "size-4 shrink-0 text-[#D4FF3F]";
  switch (name) {
    case "terminal":
      return <Terminal className={cls} aria-hidden="true" />;
    case "layers":
      return <Layers className={cls} aria-hidden="true" />;
    case "workflow":
      return <Workflow className={cls} aria-hidden="true" />;
    case "bot":
      return <Bot className={cls} aria-hidden="true" />;
  }
}

const DEFAULT_SATELLITE_POINTS: SatelliteScreenPoint[] = [
  { xPct: 37, yPct: 34 },
  { xPct: 63, yPct: 36 },
  { xPct: 37, yPct: 66 },
  { xPct: 63, yPct: 64 },
];

/**
 * Hero right-column centerpiece:
 * - "The Orbit" sphere + 20-deg orbiting ring (reused at dissolve=1 in Final CTA)
 * - Static PNG fallback on mobile, low-power devices, and prefers-reduced-motion
 * - 4 corner glass cards sized to fit the stage
 * - Live 1px ivory-25% lines joining each moving satellite to its card
 */
export function HeroCenterpiece() {
  const { heroProgressRef, heroPointerRef } = useScrollTelemetry();
  const canRender3D = useCanRender3D();
  const [afterFirstPaint, setAfterFirstPaint] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const satellitePointsRef = useRef<SatelliteScreenPoint[]>(
    DEFAULT_SATELLITE_POINTS.map((pt) => ({ ...pt }))
  );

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
      const id = win.requestIdleCallback(mount, { timeout: 180 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }

    const tid = window.setTimeout(mount, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(tid);
    };
  }, [canRender3D]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let lastDragX = 0;
    let lastDragY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setHasInteracted(true);
      heroPointerRef.current.isDragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        targetX = Math.max(
          -1,
          Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2)
        );
        targetY = Math.max(
          -1,
          Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2)
        );
      }

      if (heroPointerRef.current.isDragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        heroPointerRef.current.dragRotY += dx * 0.008;
        heroPointerRef.current.dragRotX = Math.max(
          -MAX_DRAG_PITCH_RAD,
          Math.min(MAX_DRAG_PITCH_RAD, heroPointerRef.current.dragRotX + dy * 0.005)
        );
      }
    };

    const onPointerUp = () => {
      heroPointerRef.current.isDragging = false;
    };

    const onStageLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      heroPointerRef.current.pointerX = currentX;
      heroPointerRef.current.pointerY = currentY;

      const stageRect = stage.getBoundingClientRect();

      ACADEMY_CONFIG.hero.floatingCards.forEach((card, idx) => {
        const el = cardRefs.current[idx];
        const line = lineRefs.current[idx];
        if (!el) return;

        // Subtle bounded float so corner cards remain >= 24px clear of Orbit ring & sphere
        const floatY = Math.sin(elapsed * 1.1 + card.floatDelay) * 3.5;
        const shiftX = currentX * card.depth * 0.35;
        const shiftY = currentY * card.depth * 0.3 + floatY;

        el.style.transform = `translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(
          1
        )}px, 0)`;

        if (line && stageRect.width > 0 && stageRect.height > 0) {
          const cardRect = el.getBoundingClientRect();
          const isLeft = idx === 0 || idx === 2;
          const isTop = idx === 0 || idx === 1;
          // Connect from each card's inner edge facing The Orbit
          const anchorX = isLeft ? cardRect.right - 6 : cardRect.left + 6;
          const anchorY = isTop ? cardRect.bottom - 12 : cardRect.top + 12;

          const x1Pct = ((anchorX - stageRect.left) / stageRect.width) * 100;
          const y1Pct = ((anchorY - stageRect.top) / stageRect.height) * 100;
          const sat =
            satellitePointsRef.current[idx] ?? DEFAULT_SATELLITE_POINTS[idx];

          line.setAttribute("x1", x1Pct.toFixed(2));
          line.setAttribute("y1", y1Pct.toFixed(2));
          line.setAttribute("x2", sat.xPct.toFixed(2));
          line.setAttribute("y2", sat.yPct.toFixed(2));
        }
      });

      rafId = window.requestAnimationFrame(tick);
    };

    stage.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointerleave", onStageLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      stage.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      stage.removeEventListener("pointerleave", onStageLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [heroPointerRef]);

  const showLive3D = canRender3D && afterFirstPaint;

  return (
    <div className="relative flex flex-col">
      <div
        ref={stageRef}
        className={`relative mx-auto flex h-[clamp(240px,78vw,320px)] w-full select-none items-center justify-center sm:h-[400px] lg:h-[450px] xl:h-[500px] ${showLive3D ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        {/* 3D Orbit Canvas on capable desktop; static PNG render on mobile/low-power/reduced-motion */}
        <div className="relative z-10 h-full w-full overflow-hidden">
          {showLive3D ? (
            <OrbitCanvas
              dissolveRef={heroProgressRef}
              pointerRef={heroPointerRef}
              satellitePointsRef={satellitePointsRef}
              showSatellites
              showBackgroundParticles
              baseCameraZ={9.4}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-2 md:p-4">
              <Image
                src="/images/orbit-fallback.png"
                alt="The Orbit: split marble and icosahedron lattice sphere with an orbiting ring"
                width={1000}
                height={840}
                priority
                sizes="(max-width: 767px) 340px, (max-width: 1023px) 90vw, 55vw"
                className="h-auto max-h-full w-full max-w-[340px] object-contain md:max-w-[92%]"
              />
            </div>
          )}
        </div>

        {/* 1px ivory-25% connector lines joining each live satellite to its card */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full md:block"
        >
          <g stroke="#F3EFE6" strokeOpacity="0.25" strokeWidth="1">
            {ACADEMY_CONFIG.hero.floatingCards.map((card, idx) => (
              <line
                key={card.id}
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                vectorEffect="non-scaling-stroke"
                x1={idx === 0 || idx === 2 ? "22" : "78"}
                y1={idx < 2 ? "14" : "86"}
                x2={DEFAULT_SATELLITE_POINTS[idx].xPct}
                y2={DEFAULT_SATELLITE_POINTS[idx].yPct}
              />
            ))}
          </g>
        </svg>

        {/* Floating cards at the stage corners */}
        <div className="pointer-events-none absolute inset-0 z-20 hidden md:block">
          {ACADEMY_CONFIG.hero.floatingCards.map((card, index) => (
            <div
              key={card.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              className={`pointer-events-auto absolute w-[min(232px,45%)] ${card.positionClass} will-change-transform`}
            >
              <div className="flex items-center gap-3 rounded-[var(--radius-panel)] border border-[#F3EFE6]/20 bg-[rgba(11,11,12,0.78)] px-[var(--space-16)] py-[var(--space-12)] text-[#F3EFE6] backdrop-blur-[12px] transition-all duration-200 hover:-translate-y-1 hover:border-[#D4FF3F]/50 hover:shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#F3EFE6]/16 bg-[#0B0B0C]/80">
                  <CardIcon name={card.iconName} />
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-medium leading-snug text-[#F3EFE6]">
                    {card.label}
                  </p>
                  <p className="text-[14px] leading-snug text-[#C9C5BA]">
                    {card.sublabel}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom "Drag to rotate" hint pill (13px, fades after first interaction) */}
      {showLive3D && (
        <div className="mt-[var(--space-8)] hidden justify-center md:flex">
          <div
            aria-hidden={hasInteracted}
            className={`pointer-events-none rounded-full border border-[#F3EFE6]/20 bg-[rgba(11,11,12,0.78)] px-[var(--space-16)] py-[var(--space-8)] text-[13px] font-medium text-[#F3EFE6] backdrop-blur-[12px] transition-opacity duration-300 ${
              hasInteracted ? "opacity-0" : "opacity-100"
            }`}
          >
            Drag to rotate
          </div>
        </div>
      )}

      {/* Mobile 2x2 Grid cleanly below the Orbit scene */}
      <div className="mt-[var(--space-24)] grid grid-cols-2 gap-[var(--space-12)] md:hidden">
        {ACADEMY_CONFIG.hero.floatingCards.map((card) => (
          <div
            key={card.id}
            className="flex items-start gap-[var(--space-8)] rounded-[var(--radius-panel)] border border-[#F3EFE6]/20 bg-[rgba(11,11,12,0.78)] px-[var(--space-12)] py-[var(--space-12)] text-[#F3EFE6] backdrop-blur-[12px]"
          >
            <CardIcon name={card.iconName} />
            <div className="min-w-0">
              <p className="text-[14px] font-medium leading-snug text-[#F3EFE6]">
                {card.label}
              </p>
              <p className="mt-1 text-[14px] leading-snug text-[#C9C5BA]">
                {card.sublabel}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
