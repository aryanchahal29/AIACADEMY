"use client";

import React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  ListChecks,
  PlayCircle,
  RotateCcw,
  Users,
  Video,
} from "lucide-react";
import { ACADEMY_CONFIG, resolveConfigCopy } from "@/config/academy";

export interface TrustStripItem {
  id: string;
  iconName:
    | "users"
    | "video"
    | "rotate-ccw"
    | "badge-check"
    | "play-circle"
    | "list-checks";
  title: string;
  titleFallback?: string;
  description: string;
  descriptionFallback?: string;
  href: string | null;
  requiresFreeIntroConfig?: boolean;
}

export const TRUST_STRIP_CONFIG = {
  heading: "What you can check before you pay",
  foundingCohortNote:
    "You'd be in the founding cohort. I'm keeping it small, and your feedback shapes the next one." as
      | string
      | null,
  items: [
    {
      id: "trust-seats",
      iconName: "users",
      title: "[N] seats per cohort",
      description: "Small enough that I read and review your work.",
      href: null,
      requiresFreeIntroConfig: false,
    },
    {
      id: "trust-recordings",
      iconName: "video",
      title: "Live, with recordings",
      description: "Miss a session? The recording is up within [N] hours.",
      descriptionFallback:
        "Miss a session? Recordings are up shortly after each session.",
      href: null,
      requiresFreeIntroConfig: false,
    },
    {
      id: "trust-refund",
      iconName: "rotate-ccw",
      title: "[N]-day refund window",
      description: "Read the full policy before you pay.",
      href: "/refund",
      requiresFreeIntroConfig: false,
    },
    {
      id: "trust-certificate",
      iconName: "badge-check",
      title: "A certificate you can verify",
      description: "A public link anyone can check.",
      href: null,
      requiresFreeIntroConfig: false,
    },
    {
      id: "trust-intro",
      iconName: "play-circle",
      title: "See how I teach first",
      description: "Join the free intro session.",
      href: "#courses",
      requiresFreeIntroConfig: true,
    },
    {
      id: "trust-syllabus",
      iconName: "list-checks",
      title: "The full syllabus is public",
      description: "Every module is listed below.",
      href: "#curriculum",
      requiresFreeIntroConfig: false,
    },
  ] satisfies TrustStripItem[],
};

const TRUST_ICONS: Record<
  TrustStripItem["iconName"],
  React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  users: Users,
  video: Video,
  "rotate-ccw": RotateCcw,
  "badge-check": BadgeCheck,
  "play-circle": PlayCircle,
  "list-checks": ListChecks,
};

interface ResolvedTrustItem {
  item: TrustStripItem;
  title: string;
  description: string;
}

function TrustStripCell({
  entry,
  index,
  onScrollToHash,
}: {
  entry: ResolvedTrustItem;
  index: number;
  onScrollToHash: (hash: string) => void;
}) {
  const { item, title, description } = entry;
  const Icon = TRUST_ICONS[item.iconName];

  const resolvedHref =
    item.id === "trust-intro"
      ? ACADEMY_CONFIG.cohort.freeIntroSession.href
      : item.href;

  const mdBorderPad =
    index % 2 === 0
      ? "md:pl-0 md:pr-[var(--space-24)] md:border-r md:border-[var(--surface-border)]"
      : "md:pl-[var(--space-24)] md:pr-0 md:border-r-0";

  const lgBorderPad =
    index % 3 === 0
      ? "lg:pl-0 lg:pr-[var(--space-24)] lg:border-r lg:border-[var(--surface-border)]"
      : index % 3 === 1
      ? "lg:px-[var(--space-24)] lg:border-r lg:border-[var(--surface-border)]"
      : "lg:pl-[var(--space-24)] lg:pr-0 lg:border-r-0";

  const linkClass =
    "type-meta-medium mt-[var(--space-8)] inline-block text-[#2A2823] underline decoration-[#0B0B0C]/35 underline-offset-4 transition-colors hover:text-[#0B0B0C] hover:decoration-[#0B0B0C]";

  const renderDescription = () => {
    if (!resolvedHref) {
      return (
        <p className="type-meta mt-[var(--space-8)] text-[#4A463F]">
          {description}
        </p>
      );
    }

    if (resolvedHref.startsWith("/")) {
      return (
        <Link href={resolvedHref} className={linkClass}>
          {description}
        </Link>
      );
    }

    if (resolvedHref.startsWith("#")) {
      return (
        <a
          href={resolvedHref}
          onClick={(e) => {
            e.preventDefault();
            onScrollToHash(resolvedHref);
          }}
          className={linkClass}
        >
          {description}
        </a>
      );
    }

    return (
      <a
        href={resolvedHref}
        target="_blank"
        rel="noreferrer noopener"
        className={linkClass}
      >
        {description}
      </a>
    );
  };

  return (
    <div
      className={`border-b border-[var(--surface-border)] py-[var(--space-24)] ${mdBorderPad} ${lgBorderPad}`}
    >
      <Icon className="h-6 w-6 text-[#0B0B0C]" aria-hidden={true} />
      <h4 className="type-title mt-[var(--space-16)] text-[#0B0B0C]">
        {title}
      </h4>
      {renderDescription()}
    </div>
  );
}

interface TrustStripProps {
  onScrollToHash: (hash: string) => void;
}

export function TrustStrip({ onScrollToHash }: TrustStripProps) {
  if (!ACADEMY_CONFIG.showTrustStrip) {
    return null;
  }

  const trustItems: readonly TrustStripItem[] = TRUST_STRIP_CONFIG.items;
  const visibleTrustItems: ResolvedTrustItem[] = trustItems
    .filter(
      (item) =>
        !(
          item.requiresFreeIntroConfig &&
          !ACADEMY_CONFIG.cohort.freeIntroSession.enabled
        )
    )
    .map((item) => {
      const title = resolveConfigCopy(item.title, item.titleFallback);
      const description = resolveConfigCopy(
        item.description,
        item.descriptionFallback
      );
      if (!title || !description) return null;
      return { item, title, description };
    })
    .filter((entry): entry is ResolvedTrustItem => entry !== null);

  const foundingCohortNote = resolveConfigCopy(
    TRUST_STRIP_CONFIG.foundingCohortNote
  );

  return (
    <div className="mt-[var(--space-64)]">
      <h3 className="type-title-l text-[#0B0B0C]">
        {TRUST_STRIP_CONFIG.heading}
      </h3>

      {visibleTrustItems.length > 0 && (
        <div className="mt-[var(--space-24)] grid grid-cols-1 border-t border-[var(--surface-border)] md:grid-cols-2 lg:grid-cols-3">
          {visibleTrustItems.map((entry, index) => (
            <TrustStripCell
              key={entry.item.id}
              entry={entry}
              index={index}
              onScrollToHash={onScrollToHash}
            />
          ))}
        </div>
      )}

      {foundingCohortNote && (
        <p className="type-meta-medium mt-[var(--space-24)] text-[#4A463F]">
          {foundingCohortNote}
        </p>
      )}
    </div>
  );
}
