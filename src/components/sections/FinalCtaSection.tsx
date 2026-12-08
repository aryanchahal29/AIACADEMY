"use client";

import { ArrowRight } from "lucide-react";
import { ACADEMY_CONFIG, type CourseId } from "@/config/academy";
import { FinalCtaEchoCanvas } from "@/components/three/FinalCtaEchoCanvas";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TextReveal } from "@/components/ui/TextReveal";

interface FinalCtaSectionProps {
  onEnroll: (courseId: CourseId) => void;
}

export function FinalCtaSection({ onEnroll }: FinalCtaSectionProps) {
  return (
    <section
      id="final-cta"
      className="relative overflow-hidden py-28 text-[#F3EFE6] sm:py-36 lg:py-44"
    >
      {/* 3D Lattice Echo behind headline */}
      <FinalCtaEchoCanvas />

      <div className="relative z-10 mx-auto max-w-5xl px-5 text-center sm:px-8">
        <span className="inline-block rounded-full border border-[#F3EFE6]/18 bg-[#141417] px-4 py-1.5 font-mono text-[11px] tracking-[0.2em] text-[#D4FF3F]">
          {ACADEMY_CONFIG.finalCta.eyebrow}
        </span>

        <TextReveal className="mt-8">
          <h2 className="font-serif text-[clamp(3.6rem,9.5vw,8.2rem)] leading-[0.9] tracking-[-0.03em] text-[#F3EFE6]">
            {ACADEMY_CONFIG.finalCta.headlineStart}
            <em className="italic">{ACADEMY_CONFIG.finalCta.headlineItalic}</em>
          </h2>
        </TextReveal>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#A8A298] sm:text-lg">
          {ACADEMY_CONFIG.finalCta.subline}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton
            onClick={() => onEnroll("essentials")}
            cursorLabel="Basic"
            className="inline-flex items-center gap-2.5 rounded-full bg-[#D4FF3F] px-7 py-4 text-sm font-semibold tracking-wide text-[#0B0B0C] transition-transform hover:scale-[1.03]"
          >
            <span>01 — Enroll in AI Essentials</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </MagneticButton>

          <MagneticButton
            onClick={() => onEnroll("mastery")}
            cursorLabel="Advanced"
            className="inline-flex items-center gap-2.5 rounded-full border border-[#F3EFE6]/25 bg-[#0B0B0C]/80 px-7 py-4 text-sm font-semibold tracking-wide text-[#F3EFE6] transition-colors hover:border-[#D4FF3F] hover:text-[#D4FF3F]"
          >
            <span>02 — Enroll in AI Mastery</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
