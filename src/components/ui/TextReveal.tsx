"use client";

import React, { useEffect, useRef } from "react";

interface TextRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Editorial line-by-line mask reveal (translateY 100% -> 0, opacity 0 -> 1).
 * Never rotates or skews text. Progressive-enhancement safe:
 * all headlines render visible at opacity: 1 by default if JS or IO fails.
 */
export function TextReveal({
  children,
  className = "",
  delay = 0,
}: TextRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      return;
    }

    if (container.getBoundingClientRect().top <= window.innerHeight * 0.96) {
      return;
    }

    let cancelled = false;
    let observer: IntersectionObserver | null = null;
    let scrollListening = false;
    let failSafe = 0;
    let settleTimer = 0;
    let revealed = false;
    let maxLineIndex = 0;

    const heading =
      container.querySelector<HTMLElement>("h1, h2, h3, p") ?? container;
    const wordInnerSpans: HTMLSpanElement[] = [];
    const replacements: Array<{
      parent: Node;
      inserted: Node[];
      original: Text;
    }> = [];

    const restoreOriginalNodes = () => {
      for (let i = replacements.length - 1; i >= 0; i -= 1) {
        const { parent, inserted, original } = replacements[i];
        const first = inserted[0];
        if (!first || first.parentNode !== parent) continue;
        if (inserted.some((n) => n.parentNode !== parent)) continue;
        parent.insertBefore(original, first);
        for (const node of inserted) {
          parent.removeChild(node);
        }
      }
      replacements.length = 0;
    };

    const onScrollCheck = () => {
      if (container.getBoundingClientRect().top < window.innerHeight * 0.98) {
        reveal();
      }
    };

    const reveal = () => {
      if (revealed) return;
      revealed = true;
      observer?.disconnect();
      observer = null;
      if (scrollListening) {
        window.removeEventListener("scroll", onScrollCheck);
        scrollListening = false;
      }
      if (failSafe) {
        window.clearTimeout(failSafe);
        failSafe = 0;
      }

      for (const span of wordInnerSpans) {
        span.style.transform = "translate3d(0, 0, 0)";
        span.style.opacity = "1";
      }
      const maxDelayMs =
        (delay + Math.max(0, maxLineIndex) * 0.07 + 0.76) * 1000;
      settleTimer = window.setTimeout(() => {
        for (const span of wordInnerSpans) {
          span.style.transition = "";
          span.style.transform = "";
          span.style.opacity = "1";
        }
        restoreOriginalNodes();
      }, maxDelayMs);
    };

    const init = async () => {
      try {
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }
      } catch {
        // Ignore font-loading API errors and measure with current metrics
      }
      if (cancelled || !container.isConnected) return;

      // Re-check after fonts resolve in case the heading scrolled into view
      if (container.getBoundingClientRect().top <= window.innerHeight * 0.96) {
        return;
      }

      // Wrap text-node words inside overflow-hidden line masks while preserving inline <em> tags
      const wrapTextNodes = (node: Node) => {
        const childrenNodes = Array.from(node.childNodes);
        for (const child of childrenNodes) {
          if (child.nodeType === Node.TEXT_NODE) {
            const textNode = child as Text;
            const text = textNode.textContent ?? "";
            if (!text.trim()) continue;

            const frag = document.createDocumentFragment();
            const parts = text.split(/(\s+)/);
            for (const part of parts) {
              if (!part) continue;
              if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(part));
              } else {
                const mask = document.createElement("span");
                mask.style.display = "inline-block";
                mask.style.overflow = "hidden";
                mask.style.verticalAlign = "top";
                mask.style.paddingBottom = "0.14em";
                mask.style.marginBottom = "-0.14em";

                const inner = document.createElement("span");
                inner.style.display = "inline-block";
                inner.textContent = part;
                wordInnerSpans.push(inner);
                mask.appendChild(inner);
                frag.appendChild(mask);
              }
            }
            const inserted = Array.from(frag.childNodes);
            replacements.push({ parent: node, inserted, original: textNode });
            node.replaceChild(frag, textNode);
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            wrapTextNodes(child);
          }
        }
      };

      wrapTextNodes(heading);
      if (wordInnerSpans.length === 0) return;

      // Group words into visual lines by measured Y coordinate so each line rises together
      let currentTop = Number.NEGATIVE_INFINITY;
      let lineIndex = -1;
      const lineGroups: number[] = [];

      for (const span of wordInnerSpans) {
        const top = Math.round(span.getBoundingClientRect().top);
        if (Math.abs(top - currentTop) > 6) {
          currentTop = top;
          lineIndex += 1;
        }
        lineGroups.push(lineIndex);
      }
      maxLineIndex = Math.max(0, lineIndex);

      wordInnerSpans.forEach((span, idx) => {
        const lineDelay = delay + lineGroups[idx] * 0.07; // 70ms stagger per line
        span.style.transform = "translate3d(0, 100%, 0)";
        span.style.opacity = "0";
        span.style.transition = `transform 0.72s cubic-bezier(0.22, 1, 0.36, 1) ${lineDelay}s, opacity 0.56s cubic-bezier(0.22, 1, 0.36, 1) ${lineDelay}s`;
      });

      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            reveal();
          }
        },
        { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
      );
      observer.observe(container);

      window.addEventListener("scroll", onScrollCheck, { passive: true });
      scrollListening = true;

      // Progressive enhancement fail-safe: never leave headlines further down the page stuck hidden
      failSafe = window.setTimeout(() => {
        if (!revealed) {
          reveal();
        }
      }, 1800);
    };

    void init();

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (scrollListening) {
        window.removeEventListener("scroll", onScrollCheck);
      }
      window.clearTimeout(failSafe);
      window.clearTimeout(settleTimer);
      restoreOriginalNodes();
    };
  }, [delay]);

  return (
    <div ref={ref} className={`opacity-100 ${className}`}>
      {children}
    </div>
  );
}
