"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ACADEMY_CONFIG,
  getToolLibraryCounts,
  type ToolLibraryFilter,
  type ToolLibraryItem,
} from "@/config/academy";
import { ToolLibraryLogo } from "@/components/icons/ToolLibraryLogos";

interface ToolTileProps {
  tool: ToolLibraryItem;
  index: number;
  groupTotal: number;
  logoStyle: "mono" | "brand";
  revealed: boolean;
  isFiltering: boolean;
  hasFilterInteracted: boolean;
}

function ToolTile({
  tool,
  index,
  groupTotal,
  logoStyle,
  revealed,
  isFiltering,
  hasFilterInteracted,
}: ToolTileProps) {
  const maxDelay = 300;
  const stepMs =
    groupTotal > 1
      ? Math.min(24, Math.floor(maxDelay / (groupTotal - 1)))
      : 0;
  const delayMs = hasFilterInteracted ? 0 : Math.min(index * stepMs, maxDelay);

  const transitionClass = hasFilterInteracted
    ? "transition-[opacity,transform,box-shadow] duration-200 ease-out motion-reduce:transition-none"
    : "transition-[opacity,transform,box-shadow] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

  const visibilityClass = isFiltering
    ? "opacity-0 [transform:translateY(0)]"
    : revealed
      ? "opacity-100 [transform:translateY(0)]"
      : "opacity-0 [transform:translateY(24px)] motion-reduce:opacity-100 motion-reduce:[transform:translateY(0)]";

  return (
    <li
      style={{
        transitionDelay: !isFiltering && !hasFilterInteracted ? `${delayMs}ms` : "0ms",
      }}
      className={`group relative flex h-[120px] cursor-default flex-col items-center justify-center rounded-[20px] border border-[#0B0B0C]/12 bg-[#FAF7F0] px-[6px] text-center ${transitionClass} ${visibilityClass} [@media(hover:hover)_and_(pointer:fine)]:hover:[transform:translateY(-4px)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_12px_28px_-14px_rgba(11,11,12,0.2)] motion-reduce:hover:[transform:translateY(0)] motion-reduce:hover:shadow-none`}
    >
      {tool.depth === "hands-on" && (
        <>
          <span
            aria-hidden="true"
            className="absolute right-[12px] top-[12px] h-[10px] w-[10px] rounded-full bg-[#D4FF3F] ring-[1.5px] ring-[#0B0B0C]"
          />
          <span className="sr-only">Hands-on in class</span>
        </>
      )}

      <div className="flex flex-col items-center gap-[12px] max-w-full">
        <ToolLibraryLogo
          name={tool.name}
          logo={tool.logo}
          logoSrc={tool.logoSrc}
          styleMode={logoStyle}
        />
        <span className="type-meta-medium line-clamp-2 max-w-full break-words leading-[1.2] text-[#2A2823]">
          {tool.name}
        </span>
      </div>
    </li>
  );
}

export function ToolLibrary() {
  const { toolsLibrary, toolsLogoStyle } = ACADEMY_CONFIG;

  const [activeFilter, setActiveFilter] = useState<ToolLibraryFilter>("All");
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [isFiltering, setIsFiltering] = useState(false);
  const [hasFilterInteracted, setHasFilterInteracted] = useState(false);
  // Start visible ("idle") in SSR/no-JS; arm offscreen below-fold tiles asynchronously.
  const [revealPhase, setRevealPhase] = useState<"idle" | "waiting" | "shown">(
    "idle"
  );
  const revealed = revealPhase !== "waiting";

  const rootRef = useRef<HTMLDivElement>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const revealedRef = useRef(false);

  const counts = useMemo(
    () => getToolLibraryCounts(toolsLibrary.tools),
    [toolsLibrary.tools]
  );

  const filteredBoth = useMemo(
    () =>
      activeFilter === "All"
        ? counts.bothTools
        : counts.bothTools.filter((tool) => tool.category === activeFilter),
    [activeFilter, counts.bothTools]
  );

  const filteredMastery = useMemo(
    () =>
      activeFilter === "All"
        ? counts.masteryTools
        : counts.masteryTools.filter((tool) => tool.category === activeFilter),
    [activeFilter, counts.masteryTools]
  );

  const filteredTotal = filteredBoth.length + filteredMastery.length;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const rect = el.getBoundingClientRect();
    if (prefersReducedMotion || rect.top < window.innerHeight + 160) {
      revealedRef.current = true;
      return;
    }

    const armFrame = window.requestAnimationFrame(() => {
      if (!revealedRef.current) {
        setRevealPhase("waiting");
      }
    });

    const markShown = () => {
      if (!revealedRef.current) {
        revealedRef.current = true;
        setRevealPhase("shown");
        observer.disconnect();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          markShown();
        }
      },
      { rootMargin: "160px 0px", threshold: 0.01 }
    );

    observer.observe(el);

    const failSafe = window.setTimeout(markShown, 1800);

    return () => {
      window.cancelAnimationFrame(armFrame);
      observer.disconnect();
      window.clearTimeout(failSafe);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
    };
  }, []);

  if (!toolsLibrary.enabled) {
    return null;
  }

  const handleFilterSelect = (nextFilter: ToolLibraryFilter) => {
    if (nextFilter === activeFilter) return;

    const nextCount =
      nextFilter === "All"
        ? counts.totalCount
        : counts.enabledTools.filter((tool) => tool.category === nextFilter).length;

    setHasFilterInteracted(true);
    setLiveAnnouncement(`Showing ${nextCount} tools`);

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setActiveFilter(nextFilter);
      setIsFiltering(false);
      return;
    }

    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
    }

    setIsFiltering(true);
    fadeTimerRef.current = window.setTimeout(() => {
      setActiveFilter(nextFilter);
      window.requestAnimationFrame(() => {
        setIsFiltering(false);
      });
    }, 100);
  };

  const usesSimpleIcons = counts.enabledTools.some(
    (tool) => !tool.logoSrc && tool.logo?.package === "simple-icons"
  );
  const usesLobeIcons = counts.enabledTools.some(
    (tool) => !tool.logoSrc && tool.logo?.package === "lobe"
  );

  let packageCredit = "";
  if (usesSimpleIcons && usesLobeIcons) {
    packageCredit = " Logos via Simple Icons and Lobe Icons.";
  } else if (usesSimpleIcons) {
    packageCredit = " Logos via Simple Icons.";
  } else if (usesLobeIcons) {
    packageCredit = " Logos via Lobe Icons.";
  }

  return (
    <div
      id="tools"
      ref={rootRef}
      data-reveal={revealPhase}
      className="mt-[var(--space-64)] scroll-mt-[calc(var(--nav-height)+24px)] border-t border-[#0B0B0C]/14 pt-[var(--space-48)]"
    >
      <div>
        <span className="type-label text-[#5B574E]">{toolsLibrary.label}</span>
        <h3 className="type-display-m mt-[var(--space-16)] text-[#0B0B0C]">
          {counts.totalLabel} AI tools, and{" "}
          <em className="italic">how to choose</em> between them.
        </h3>
        <p className="type-lead mt-[var(--space-16)] max-w-[56ch] text-[#4A463F]">
          I teach {counts.handsOnCount} of them hands-on in class. For the rest,
          you get a short note on what each one does and when to pick it, so you
          are never stuck with one tool.
        </p>

        <div className="type-meta mt-[var(--space-16)] flex items-center gap-[var(--space-8)] text-[#2A2823]">
          <span
            aria-hidden="true"
            className="inline-block h-[10px] w-[10px] shrink-0 rounded-full bg-[#D4FF3F] ring-[1.5px] ring-[#0B0B0C]"
          />
          <span>{toolsLibrary.legendLabel}</span>
        </div>
      </div>

      {/* Filter chips */}
      <div
        role="group"
        aria-label="Filter AI tools by category"
        className="-mx-[var(--container-px)] mt-[var(--space-32)] flex flex-nowrap gap-[var(--space-8)] overflow-x-auto px-[var(--container-px)] py-[4px] scroll-px-[var(--container-px)] [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {toolsLibrary.filters.map((filter) => {
          const isSelected = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleFilterSelect(filter)}
              className={`type-meta-medium shrink-0 cursor-pointer whitespace-nowrap rounded-full px-[var(--space-20)] py-[var(--space-8)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0C] motion-reduce:transition-none ${
                isSelected
                  ? "bg-[#0B0B0C] text-[#F3EFE6]"
                  : "border border-[#0B0B0C]/16 bg-[#FAF7F0] text-[#4A463F] hover:border-[#0B0B0C]/35 hover:text-[#0B0B0C]"
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* Live filter announcement for assistive technology */}
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement || `Showing ${filteredTotal} tools`}
      </p>

      {/* Two course groups */}
      <div className="mt-[var(--space-32)] space-y-[var(--space-40)]">
        {filteredBoth.length > 0 && (
          <div>
            <p className="type-label text-[#5B574E]">
              {toolsLibrary.groupLabels.both} &middot; {filteredBoth.length} tools
            </p>
            <ul
              aria-label="AI tools in the tool library"
              className="mt-[var(--space-16)] grid grid-cols-3 gap-[12px] md:grid-cols-4 md:gap-[16px] lg:grid-cols-5 xl:grid-cols-6"
            >
              {filteredBoth.map((tool, index) => (
                <ToolTile
                  key={tool.id}
                  tool={tool}
                  index={index}
                  groupTotal={filteredBoth.length}
                  logoStyle={toolsLogoStyle}
                  revealed={revealed}
                  isFiltering={isFiltering}
                  hasFilterInteracted={hasFilterInteracted}
                />
              ))}
            </ul>
          </div>
        )}

        {filteredMastery.length > 0 && (
          <div>
            <p className="type-label text-[#5B574E]">
              {toolsLibrary.groupLabels.mastery} &middot; {filteredMastery.length}{" "}
              tools
            </p>
            <ul
              aria-label="AI tools in the tool library"
              className="mt-[var(--space-16)] grid grid-cols-3 gap-[12px] md:grid-cols-4 md:gap-[16px] lg:grid-cols-5 xl:grid-cols-6"
            >
              {filteredMastery.map((tool, index) => (
                <ToolTile
                  key={tool.id}
                  tool={tool}
                  index={index}
                  groupTotal={filteredMastery.length}
                  logoStyle={toolsLogoStyle}
                  revealed={revealed}
                  isFiltering={isFiltering}
                  hasFilterInteracted={hasFilterInteracted}
                />
              ))}
            </ul>
          </div>
        )}
      </div>

      <p className="type-meta mt-[var(--space-32)] text-[#4A463F]">
        {toolsLibrary.disclaimer}
        {packageCredit}
      </p>
    </div>
  );
}
