"use client";

import React, { useEffect, useRef } from "react";

interface TextRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Editorial line reveal rising out of a soft 3D mask (rotateX(-60deg -> 0))
 * with complete progressive-enhancement safety:
 * visible by default at opacity: 1 so headings never render blank if JS/IO fails.
 */
export function TextReveal({
  children,
  className = "",
  delay = 0,
}: TextRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.95) {
      return;
    }

    el.style.transformOrigin = "50% 100%";
    el.style.transform =
      "perspective(900px) translate3d(0, 22px, 0) rotateX(-60deg)";
    el.style.transition = `transform 0.72s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s`;

    const reveal = () => {
      el.style.transform =
        "perspective(900px) translate3d(0, 0, 0) rotateX(0deg)";
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          reveal();
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);

    const onScrollCheck = () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
        reveal();
        observer.disconnect();
        window.removeEventListener("scroll", onScrollCheck);
      }
    };
    window.addEventListener("scroll", onScrollCheck, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScrollCheck);
      el.style.transform =
        "perspective(900px) translate3d(0, 0, 0) rotateX(0deg)";
    };
  }, [delay]);

  return (
    <div ref={ref} className={`opacity-100 ${className}`}>
      {children}
    </div>
  );
}
