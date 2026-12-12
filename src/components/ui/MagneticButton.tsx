"use client";

import React, { useEffect, useRef } from "react";

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  wipeVariant?: "volt" | "ink" | "none";
}

export function MagneticButton({
  children,
  className = "",
  wipeVariant = "none",
  onClick,
  type = "button",
  ...props
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;

    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!fine || reduced) return;

    let rafId = 0;
    let active = false;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let hovering = false;

    const tick = () => {
      curX += (targetX - curX) * 0.2;
      curY += (targetY - curY) * 0.2;

      const settled =
        Math.abs(targetX - curX) < 0.05 && Math.abs(targetY - curY) < 0.05;

      if (settled) {
        curX = targetX;
        curY = targetY;

        if (!hovering) {
          el.style.transform = "";
        } else {
          const finalY = Math.max(-8, Math.min(8, curY - 2));
          el.style.transform = `translate3d(${curX.toFixed(
            2
          )}px, ${finalY.toFixed(2)}px, 0)`;
        }
        el.style.willChange = "";
        active = false;
        rafId = 0;
        return;
      }

      const lift = hovering ? -2 : 0;
      const finalY = Math.max(-8, Math.min(8, curY + lift));
      el.style.willChange = "transform";
      el.style.transform = `translate3d(${curX.toFixed(
        2
      )}px, ${finalY.toFixed(2)}px, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!active) {
        active = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      // Subtle magnetic pull capped at 8px
      targetX = Math.max(-8, Math.min(8, dx));
      targetY = Math.max(-8, Math.min(8, dy));
      hovering = true;
      startLoop();
    };

    const onPointerLeave = () => {
      hovering = false;
      targetX = 0;
      targetY = 0;
      startLoop();
    };

    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerleave", onPointerLeave);

    return () => {
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
      el.style.transform = "";
      el.style.willChange = "";
    };
  }, []);

  const wipeLayer =
    wipeVariant === "volt"
      ? "before:absolute before:inset-0 before:origin-left before:scale-x-0 before:bg-[#D4FF3F] before:transition-transform before:duration-300 before:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:before:transition-none [@media(hover:hover)]:hover:before:scale-x-100 [@media(hover:hover)]:hover:text-[#0B0B0C]"
      : wipeVariant === "ink"
      ? "before:absolute before:inset-0 before:origin-left before:scale-x-0 before:bg-[#e5ff7a] before:transition-transform before:duration-300 before:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:before:transition-none [@media(hover:hover)]:hover:before:scale-x-100"
      : "";

  return (
    <button
      ref={btnRef}
      type={type}
      onClick={onClick}
      className={`group relative cursor-pointer overflow-hidden transition-colors duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none [&_svg]:transition-transform [&_svg]:duration-300 motion-reduce:[&_svg]:transition-none [@media(hover:hover)]:motion-safe:hover:[&_svg]:translate-x-1 ${wipeLayer} ${className}`}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center gap-[var(--space-8)]">
        {children}
      </span>
    </button>
  );
}
