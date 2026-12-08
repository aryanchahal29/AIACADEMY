"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Bot, Layers, Terminal, Workflow, Database } from "lucide-react";
import { ACADEMY_CONFIG, type HeroFloatingCard } from "@/config/academy";
import { useScrollTelemetry } from "@/components/providers/ThemeScrollController";

const HeroBustScene = dynamic(() => import("./HeroBustScene"), {
  ssr: false,
  loading: () => <BustFallbackGraphic />,
});

let cachedWebGLSupport: boolean | null = null;

function checkWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    cachedWebGLSupport = Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

function subscribeCapability(callback: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  window.addEventListener("resize", callback);
  return () => {
    mql.removeEventListener("change", callback);
    window.removeEventListener("resize", callback);
  };
}

function getCanRender3DSnapshot(): boolean {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = window.innerWidth < 768;
  const lowCores =
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 2;
  return !reduced && !isSmall && !lowCores && checkWebGLSupport();
}

function getServerRender3DSnapshot(): boolean {
  return false;
}

function CardIcon({ name }: { name: HeroFloatingCard["iconName"] }) {
  const cls = "h-3.5 w-3.5 text-[#D4FF3F]";
  switch (name) {
    case "terminal":
      return <Terminal className={cls} aria-hidden="true" />;
    case "layers":
      return <Layers className={cls} aria-hidden="true" />;
    case "workflow":
      return <Workflow className={cls} aria-hidden="true" />;
    case "bot":
      return <Bot className={cls} aria-hidden="true" />;
    case "database":
      return <Database className={cls} aria-hidden="true" />;
  }
}

function BustFallbackGraphic() {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center"
      role="img"
      aria-label="Architectural sculpture transitioning into an AI lattice"
    >
      <svg
        viewBox="0 0 360 420"
        className="h-[82%] w-[82%] max-w-[340px]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="marbleHalf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3EFE6" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#8E887E" stopOpacity="0.65" />
          </linearGradient>
        </defs>
        <circle
          cx="180"
          cy="205"
          r="152"
          stroke="#F3EFE6"
          strokeOpacity="0.1"
          strokeDasharray="3 6"
        />
        <ellipse
          cx="180"
          cy="205"
          rx="132"
          ry="165"
          stroke="#D4FF3F"
          strokeOpacity="0.22"
          transform="rotate(-12 180 205)"
        />
        {/* Left sculptural marble half */}
        <path
          d="M178 62C136 62 112 94 112 138C112 174 128 202 146 218V252C116 266 78 296 72 346H178V62Z"
          fill="url(#marbleHalf)"
        />
        {/* Luminous crack seam */}
        <path
          d="M178 62L172 112L184 148L170 198L182 246L174 346"
          stroke="#D4FF3F"
          strokeWidth="2.5"
        />
        {/* Right lattice half */}
        <path
          d="M178 62C220 62 244 94 244 138C244 174 228 202 210 218V252C240 266 278 296 284 346H178"
          stroke="#D4FF3F"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <g stroke="#F3EFE6" strokeOpacity="0.24" strokeWidth="1">
          <line x1="184" y1="100" x2="235" y2="128" />
          <line x1="235" y1="128" x2="210" y2="188" />
          <line x1="184" y1="148" x2="235" y2="128" />
          <line x1="170" y1="198" x2="246" y2="275" />
          <line x1="210" y1="218" x2="270" y2="318" />
        </g>
        <g fill="#D4FF3F">
          <circle cx="235" cy="128" r="2.5" />
          <circle cx="246" cy="275" r="2.5" />
          <circle cx="268" cy="186" r="2" opacity="0.7" />
          <circle cx="286" cy="240" r="1.8" opacity="0.55" />
        </g>
      </svg>
    </div>
  );
}

export function HeroCenterpiece() {
  const { heroProgressRef } = useScrollTelemetry();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const canRender3D = useSyncExternalStore(
    subscribeCapability,
    getCanRender3DSnapshot,
    getServerRender3DSnapshot
  );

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

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      pointerRef.current.x = currentX;
      pointerRef.current.y = -currentY;

      ACADEMY_CONFIG.hero.floatingCards.forEach((card, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;
        const floatY = Math.sin(elapsed * 1.15 + card.floatDelay) * 7;
        const shiftX = currentX * card.depth;
        const shiftY = currentY * card.depth * 0.7 + floatY;
        const tiltY = currentX * 8;
        const tiltX = -currentY * 8;
        el.style.transform = `perspective(900px) translate3d(${shiftX.toFixed(
          2
        )}px, ${shiftY.toFixed(2)}px, 0) rotateX(${tiltX.toFixed(
          2
        )}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    stage.addEventListener("pointerleave", onPointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative mx-auto flex h-[390px] w-full max-w-[600px] items-center justify-center sm:h-[460px] lg:h-[580px]"
    >
      {/* Subtle architectural reticle behind bust */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full border border-[#F3EFE6]/[0.07]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-16 rounded-full border border-dashed border-[#D4FF3F]/15"
      />

      {/* Connecting SVG hairline filaments between centerpiece & floating cards */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
      >
        <g stroke="#F3EFE6" strokeOpacity="0.18" strokeWidth="0.22">
          <line x1="22" y1="18" x2="43" y2="34" />
          <line x1="80" y1="22" x2="58" y2="37" />
          <line x1="19" y1="72" x2="42" y2="57" />
          <line x1="78" y1="78" x2="59" y2="62" />
        </g>
        <g fill="#D4FF3F" fillOpacity="0.75">
          <circle cx="43" cy="34" r="0.65" />
          <circle cx="58" cy="37" r="0.65" />
          <circle cx="42" cy="57" r="0.65" />
          <circle cx="59" cy="62" r="0.65" />
        </g>
      </svg>

      {/* 3D Canvas or Graceful Architectural Fallback */}
      <div className="relative z-10 h-full w-full">
        {canRender3D ? (
          <HeroBustScene
            heroProgressRef={heroProgressRef}
            pointerRef={pointerRef}
          />
        ) : (
          <BustFallbackGraphic />
        )}
      </div>

      {/* Floating Frosted-Glass Cards (Desktop orbital placement) */}
      <div className="pointer-events-none absolute inset-0 z-20 hidden md:block">
        {ACADEMY_CONFIG.hero.floatingCards.map((card, index) => (
          <div
            key={card.id}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            className={`pointer-events-auto absolute ${card.positionClass} will-change-transform`}
          >
            <div
              data-cursor="Inspect"
              className="group flex items-start gap-3 rounded-2xl border border-[#F3EFE6]/16 bg-[#141418]/55 px-4 py-3 text-[#F3EFE6] backdrop-blur-md transition-colors duration-200 hover:border-[#D4FF3F]/55"
            >
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#F3EFE6]/15 bg-[#0B0B0C]/60">
                <CardIcon name={card.iconName} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] tracking-widest text-[#A8A298]">
                    {card.index}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D4FF3F]" />
                </div>
                <p className="text-sm font-medium tracking-tight text-[#F3EFE6]">
                  {card.label}
                </p>
                <p className="text-[11px] text-[#A8A298]">{card.sublabel}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Clean 2x2 Frosted Strip below bust */}
      <div className="absolute right-0 -bottom-8 left-0 z-20 grid grid-cols-2 gap-2 md:hidden">
        {ACADEMY_CONFIG.hero.floatingCards.map((card) => (
          <div
            key={card.id}
            className="flex items-center gap-2.5 rounded-xl border border-[#F3EFE6]/16 bg-[#141418]/65 px-3 py-2 text-[#F3EFE6] backdrop-blur-md"
          >
            <CardIcon name={card.iconName} />
            <span className="truncate text-xs font-medium">{card.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
