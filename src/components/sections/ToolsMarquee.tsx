"use client";

import { useEffect, useRef } from "react";
import { ACADEMY_CONFIG } from "@/config/academy";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function ToolsMarquee() {
  const items = ACADEMY_CONFIG.toolsMarquee.items;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const { velocityRef } = useSmoothScroll();

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    let offset = 0;
    let direction = -1;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0 && !pausedRef.current) {
        const vel = velocityRef.current;
        if (Math.abs(vel) > 0.35) {
          direction = vel > 0 ? -1 : 1;
        }
        const speedBoost = Math.min(260, Math.abs(vel) * 4.5);
        const speed = 52 + speedBoost;

        offset += direction * speed * dt;

        if (offset <= -halfWidth) offset += halfWidth;
        if (offset >= 0) offset -= halfWidth;

        track.style.transform = `translate3d(${Math.round(offset)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [velocityRef]);

  return (
    <section
      aria-label="Tools and skills taught"
      className="theme-dark relative overflow-hidden border-y border-[var(--surface-border)] py-[var(--space-32)]"
    >
      <div className="youvo-container mb-[var(--space-16)]">
        <p className="youvo-mono text-[#B5B1A6] uppercase">
          {ACADEMY_CONFIG.toolsMarquee.label}
        </p>
      </div>

      <div
        className="relative overflow-hidden"
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
        onFocusCapture={() => {
          pausedRef.current = true;
        }}
        onBlurCapture={() => {
          pausedRef.current = false;
        }}
      >
        <div
          ref={trackRef}
          className="flex w-max items-center gap-[var(--space-32)] px-[var(--space-16)] motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center"
        >
          {[...items, ...items].map((tool, index) => (
            <div
              key={`${tool}-${index}`}
              className={`flex shrink-0 items-center gap-[var(--space-32)] ${index >= items.length ? "motion-reduce:hidden" : ""}`}
              aria-hidden={index >= items.length}
            >
              <span className="font-sans text-[20px] font-medium tracking-[-0.015em] text-[#F3EFE6] sm:text-[24px]">
                {tool}
              </span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#D4FF3F]"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
