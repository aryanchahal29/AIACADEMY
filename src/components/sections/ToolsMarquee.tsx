"use client";

import { useEffect, useRef } from "react";
import { ACADEMY_CONFIG } from "@/config/academy";
import { ToolMark } from "@/components/icons/ToolLogos";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

export function ToolsMarquee() {
  const { label, items } = ACADEMY_CONFIG.toolsMarquee;
  const isGraphite = ACADEMY_CONFIG.marqueeStyle === "graphite";
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const inViewRef = useRef(true);
  const { velocityRef } = useSmoothScroll();

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => {
          inViewRef.current = entry.isIntersecting;
        },
        { rootMargin: "100px" }
      );
      io.observe(section);
    }

    let offset = 0;
    let direction = -1;
    let currentSpeed = 52;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!document.hidden && inViewRef.current && !pausedRef.current) {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          const vel = velocityRef.current;
          if (Math.abs(vel) > 0.35) {
            direction = vel > 0 ? -1 : 1;
          }
          // Capped scroll-velocity boost so marquee remains readable
          const speedBoost = Math.min(135, Math.abs(vel) * 4.5);
          const targetSignedSpeed = direction * (52 + speedBoost);
          currentSpeed += (targetSignedSpeed - currentSpeed) * 0.14;

          offset += currentSpeed * dt;

          if (offset <= -halfWidth) offset += halfWidth;
          if (offset >= 0) offset -= halfWidth;

          track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      io?.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [velocityRef]);

  const containerClass = isGraphite
    ? "relative flex items-center overflow-clip border-y border-[#F3EFE6]/10 bg-[#151517] text-[#F3EFE6] motion-safe:h-[64px] motion-safe:md:h-[80px] motion-reduce:h-auto motion-reduce:px-[var(--container-px)] motion-reduce:py-[24px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3EFE6]"
    : "relative flex items-center overflow-clip border border-[#0B0B0C]/10 bg-[#F3EFE6] text-[#0B0B0C] motion-safe:h-[64px] motion-safe:md:h-[80px] motion-safe:rounded-[999px] motion-reduce:h-auto motion-reduce:rounded-[32px] motion-reduce:px-[16px] motion-reduce:md:px-[24px] motion-reduce:py-[24px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3EFE6]";

  const dividerClass = isGraphite
    ? "h-[32px] w-px shrink-0 bg-[#F3EFE6]/18 motion-reduce:hidden"
    : "h-[32px] w-px shrink-0 bg-[#0B0B0C]/15 motion-reduce:hidden";

  const marqueeRail = (
    <div
      tabIndex={0}
      aria-label={label}
      className={containerClass}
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
        aria-hidden="true"
        className="flex w-max items-center motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-[12px]"
      >
        {[...items, ...items].map((tool, index) => (
          <div
            key={`${tool.name}-${index}`}
            className={`flex shrink-0 items-center ${
              index >= items.length ? "motion-reduce:hidden" : ""
            }`}
          >
            <div className="flex items-center gap-[12px] motion-safe:px-[24px] motion-safe:md:px-[40px] motion-reduce:px-[12px] motion-reduce:md:px-[24px] motion-reduce:py-[6px]">
              <ToolMark icon={tool.icon} />
              <span className="type-marquee">{tool.name}</span>
            </div>
            <span aria-hidden="true" className={dividerClass} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      data-theme="dark"
      aria-label="Tools and skills taught"
      className="theme-dark relative overflow-hidden bg-[#0B0B0C] pt-[40px] pb-[calc(var(--sheet-radius)+64px)] lg:pb-[calc(var(--sheet-radius)+96px)]"
    >
      <div className="youvo-container mb-[20px]">
        <p className="type-label text-[#B5B1A6]">{label}</p>
      </div>

      <ul className="sr-only">
        {items.map((tool, index) => (
          <li key={`${tool.name}-${index}`}>{tool.name}</li>
        ))}
      </ul>

      {isGraphite ? (
        marqueeRail
      ) : (
        <div className="youvo-container">{marqueeRail}</div>
      )}
    </section>
  );
}
