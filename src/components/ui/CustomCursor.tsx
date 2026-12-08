"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

function subscribeCursorSupport(callback: () => void) {
  const mqlFine = window.matchMedia("(pointer: fine)");
  const mqlMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  mqlFine.addEventListener("change", callback);
  mqlMotion.addEventListener("change", callback);
  return () => {
    mqlFine.removeEventListener("change", callback);
    mqlMotion.removeEventListener("change", callback);
  };
}

function getCursorSupportSnapshot(): boolean {
  return (
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function getCursorServerSnapshot(): boolean {
  return false;
}

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const enabled = useSyncExternalStore(
    subscribeCursorSupport,
    getCursorSupportSnapshot,
    getCursorServerSnapshot
  );

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.classList.add("has-custom-cursor");

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let visible = false;
    let rafId = 0;

    const setHoverState = (target: EventTarget | null) => {
      const el = cursorRef.current;
      const labelEl = labelRef.current;
      if (!el || !labelEl) return;

      const node = target instanceof Element ? target : null;
      const cursorTarget = node?.closest<HTMLElement>("[data-cursor]");
      const interactive = node?.closest<HTMLElement>(
        'a, button, [role="button"], [role="tab"], input, select, textarea, label'
      );

      if (cursorTarget) {
        const text = cursorTarget.getAttribute("data-cursor") || "";
        el.dataset.state = text ? "label" : "active";
        labelEl.textContent = text;
      } else if (interactive) {
        el.dataset.state = "active";
        labelEl.textContent = "";
      } else {
        el.dataset.state = "idle";
        labelEl.textContent = "";
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible && cursorRef.current) {
        visible = true;
        currentX = targetX;
        currentY = targetY;
        cursorRef.current.style.opacity = "1";
      }
      setHoverState(e.target);
    };

    const onPointerLeave = () => {
      visible = false;
      if (cursorRef.current) {
        cursorRef.current.style.opacity = "0";
      }
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-state="idle"
      className="pointer-events-none fixed top-0 left-0 z-[200] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-200 [&[data-state=active]_.cursor-ring]:scale-[1.7] [&[data-state=active]_.cursor-ring]:border-[#D4FF3F] [&[data-state=label]_.cursor-ring]:h-14 [&[data-state=label]_.cursor-ring]:w-14 [&[data-state=label]_.cursor-ring]:bg-[#D4FF3F] [&[data-state=label]_.cursor-ring]:border-[#D4FF3F] [&[data-state=label]_.cursor-dot]:opacity-0 [&[data-state=label]_.cursor-label]:opacity-100"
    >
      <div className="cursor-ring flex h-8 w-8 items-center justify-center rounded-full border border-[#D4FF3F]/70 bg-transparent transition-all duration-200 ease-out">
        <span
          ref={labelRef}
          className="cursor-label font-mono text-[10px] font-semibold tracking-wider text-[#0B0B0C] uppercase opacity-0 transition-opacity duration-150"
        />
      </div>
      <div className="cursor-dot absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4FF3F] transition-opacity duration-150" />
    </div>
  );
}
