"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CourseId } from "@/config/academy";
import {
  SmoothScrollProvider,
  useSmoothScroll,
} from "@/components/providers/SmoothScrollProvider";
import { ThemeScrollController } from "@/components/providers/ThemeScrollController";
import { SharedWebGLRoot } from "@/components/three/SharedWebGLRoot";
import { IntroCurtain } from "@/components/ui/IntroCurtain";
import { Navbar } from "@/components/sections/Navbar";
import { StickyCourseBar } from "@/components/sections/StickyCourseBar";
import { HeroSection } from "@/components/sections/HeroSection";
import { ToolsMarquee } from "@/components/sections/ToolsMarquee";
import { WhyYouVoSection } from "@/components/sections/WhyYouVoSection";
import { CoursesSection } from "@/components/sections/CoursesSection";
import { CurriculumSection } from "@/components/sections/CurriculumSection";
import { MethodSection } from "@/components/sections/MethodSection";
import { InstructorSection } from "@/components/sections/InstructorSection";
import { ShowcaseSection } from "@/components/sections/ShowcaseSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { Footer } from "@/components/sections/Footer";
import { MobileEnrollBar } from "@/components/sections/MobileEnrollBar";
import { EnrollmentModal } from "@/components/modals/EnrollmentModal";
import { IntroVideoModal } from "@/components/modals/IntroVideoModal";
import { trackEvent } from "@/lib/analytics";

function IntroVideoModalWithScroll({
  open,
  onClose,
  onBeforeExplore,
}: {
  open: boolean;
  onClose: () => void;
  onBeforeExplore: () => void;
}) {
  const { scrollTo } = useSmoothScroll();

  return (
    <IntroVideoModal
      open={open}
      onClose={onClose}
      onExploreCourses={() => {
        onBeforeExplore();
        scrollTo("#courses");
      }}
    />
  );
}

export function YouVoLanding() {
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CourseId>("essentials");
  const [recommendedCourseId, setRecommendedCourseId] =
    useState<CourseId | null>(null);
  const [highlightedCourseId, setHighlightedCourseId] =
    useState<CourseId | null>(null);
  const [introOpen, setIntroOpen] = useState(false);
  const [introReady, setIntroReady] = useState(false);

  const modalOpen = enrollOpen || introOpen;
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const skipFocusRestoreRef = useRef(false);
  const wasModalOpenRef = useRef(false);
  const highlightTimeoutRef = useRef<number | null>(null);

  // Fail-safe ensuring Hero Orbit always becomes visible within 1.5s
  useEffect(() => {
    const tid = window.setTimeout(() => {
      setIntroReady(true);
    }, 1450);
    return () => window.clearTimeout(tid);
  }, []);

  useEffect(() => {
    if (wasModalOpenRef.current && !modalOpen) {
      if (skipFocusRestoreRef.current) {
        skipFocusRestoreRef.current = false;
      } else if (
        !document.activeElement ||
        document.activeElement === document.body
      ) {
        lastFocusRef.current?.focus({ preventScroll: true });
      }
      lastFocusRef.current = null;
    }
    wasModalOpenRef.current = modalOpen;
  }, [modalOpen]);

  const captureModalTrigger = useCallback(() => {
    skipFocusRestoreRef.current = false;
    lastFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  }, []);

  const handleOpenEnroll = useCallback(
    (courseId: CourseId = "essentials", source = "page") => {
      captureModalTrigger();
      setSelectedCourse(courseId);
      setEnrollOpen(true);
      trackEvent("enrollment_start", { courseId, source });
    },
    [captureModalTrigger]
  );

  const handleOpenIntro = useCallback(() => {
    captureModalTrigger();
    setIntroOpen(true);
  }, [captureModalTrigger]);

  const handleHighlightCourse = useCallback((courseId: CourseId) => {
    if (highlightTimeoutRef.current !== null) {
      window.clearTimeout(highlightTimeoutRef.current);
    }
    setHighlightedCourseId(courseId);
    highlightTimeoutRef.current = window.setTimeout(() => {
      setHighlightedCourseId((prev) => (prev === courseId ? null : prev));
      highlightTimeoutRef.current = null;
    }, 1500);
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current !== null) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  return (
    <SmoothScrollProvider>
      <ThemeScrollController>
        <SharedWebGLRoot>
          <IntroCurtain
            onLiftStart={() => setIntroReady(true)}
            onComplete={() => setIntroReady(true)}
          />

          {/* Subtle editorial film-grain overlay */}
          <div
            aria-hidden="true"
            className="film-grain pointer-events-none fixed inset-0 z-[90] opacity-[0.032]"
          />

          <div inert={modalOpen}>
            <Navbar onEnroll={handleOpenEnroll} />
          </div>

          <StickyCourseBar
            hidden={modalOpen}
            courseId={recommendedCourseId}
            onEnroll={handleOpenEnroll}
          />

          <main id="main-content" inert={modalOpen} className="relative">
            <HeroSection
              onOpenIntro={handleOpenIntro}
              introReady={introReady}
            />
            <ToolsMarquee />
            <div
              id="ivory-sheet"
              data-theme="light"
              className="academy-sheet-ivory theme-light pb-[calc(var(--sheet-radius)+64px)] lg:pb-[calc(var(--sheet-radius)+96px)]"
            >
              <div
                id="ivory-depth-cue"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[22] bg-[#0B0B0C] opacity-0"
              />
              <WhyYouVoSection onHighlightCourse={handleHighlightCourse} />
              <CoursesSection
                onEnroll={handleOpenEnroll}
                recommendedCourseId={recommendedCourseId}
                highlightedCourseId={highlightedCourseId}
                onRecommendCourse={setRecommendedCourseId}
              />
              <CurriculumSection onEnroll={handleOpenEnroll} />
              <MethodSection />
              <InstructorSection />
              <ShowcaseSection />
              <FaqSection />
            </div>
            <FinalCtaSection onEnroll={handleOpenEnroll} />
          </main>

          <div inert={modalOpen}>
            <Footer />
          </div>

          <MobileEnrollBar
            hidden={modalOpen}
            courseId={recommendedCourseId}
            onEnroll={handleOpenEnroll}
          />

          <EnrollmentModal
            open={enrollOpen}
            initialCourseId={selectedCourse}
            onClose={() => setEnrollOpen(false)}
          />

          <IntroVideoModalWithScroll
            open={introOpen}
            onClose={() => setIntroOpen(false)}
            onBeforeExplore={() => {
              skipFocusRestoreRef.current = true;
            }}
          />
        </SharedWebGLRoot>
      </ThemeScrollController>
    </SmoothScrollProvider>
  );
}
