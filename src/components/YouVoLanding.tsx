"use client";

import { useState } from "react";
import type { CourseId } from "@/config/academy";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ThemeScrollController } from "@/components/providers/ThemeScrollController";
import { IntroCurtain } from "@/components/ui/IntroCurtain";
import { PersistentStage } from "@/components/three/PersistentStage";
import { Navbar } from "@/components/sections/Navbar";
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

export function YouVoLanding() {
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CourseId>("essentials");
  const [introOpen, setIntroOpen] = useState(false);

  const handleOpenEnroll = (
    courseId: CourseId = "essentials",
    source = "page"
  ) => {
    setSelectedCourse(courseId);
    setEnrollOpen(true);
    trackEvent("enrollment_start", { courseId, source });
  };

  return (
    <SmoothScrollProvider>
      <ThemeScrollController>
        <IntroCurtain />

        {/* Subtle editorial film-grain overlay */}
        <div
          aria-hidden="true"
          className="film-grain pointer-events-none fixed inset-0 z-[90] opacity-[0.032]"
        />

        <Navbar onEnroll={handleOpenEnroll} />

        <main id="main-content" className="relative z-10">
          <HeroSection onOpenIntro={() => setIntroOpen(true)} />
          <ToolsMarquee />
          <div className="academy-light-content theme-light relative isolate pb-[var(--space-48)] lg:pb-[var(--space-64)]">
            <PersistentStage />
            <WhyYouVoSection />
            <CoursesSection onEnroll={handleOpenEnroll} />
            <CurriculumSection onEnroll={handleOpenEnroll} />
            <MethodSection />
            <InstructorSection />
            <ShowcaseSection />
            <FaqSection />
          </div>
          <FinalCtaSection onEnroll={handleOpenEnroll} />
        </main>

        <Footer />

        <MobileEnrollBar
          hidden={enrollOpen || introOpen}
          onEnroll={handleOpenEnroll}
        />

        <EnrollmentModal
          open={enrollOpen}
          initialCourseId={selectedCourse}
          onClose={() => setEnrollOpen(false)}
        />

        <IntroVideoModal
          open={introOpen}
          onClose={() => setIntroOpen(false)}
          onExploreCourses={() => {
            document
              .getElementById("courses")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      </ThemeScrollController>
    </SmoothScrollProvider>
  );
}
