import type { Metadata } from "next";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import {
  serializeCourse,
  serializeCourseCard,
  type CourseCardData,
} from "@/lib/serializers";
import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { Hero, TrustBar } from "@/components/landing/Hero";
import { CoursesGrid } from "@/components/landing/CoursesGrid";
import { SampleLesson, type SamplePreview } from "@/components/landing/SampleLesson";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { CompareFormats } from "@/components/landing/CompareFormats";
import { Instructors } from "@/components/landing/Instructors";
import { Testimonials } from "@/components/landing/Testimonials";
import { InstagramFeed } from "@/components/landing/InstagramFeed";
import { CertificateSection } from "@/components/landing/CertificateSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { Footer } from "@/components/landing/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsApp";

// Title and description come from the root layout; this only pins the canonical
// so the homepage doesn't compete with any trailing-slash or campaign-tagged
// variant of itself.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

import { CoursePromoPopup } from "@/components/landing/CoursePromoPopup";
import { SpinWheelOffer } from "@/components/landing/SpinWheelOffer";

export const dynamic = "force-dynamic";

async function getPublishedCourses(): Promise<CourseCardData[]> {
  try {
    await dbConnect();
    const docs = await Course.find({ isPublished: true }).sort({ order: 1 });
    return docs.map(serializeCourseCard);
  } catch (err) {
    // Landing must render even if the database is unreachable.
    console.error("Failed to load courses for landing page:", err);
    return [];
  }
}

/** First published course's free-preview lesson that has a video (for the sample section). */
async function getPreviewLesson(): Promise<SamplePreview | null> {
  try {
    await dbConnect();
    const doc = await Course.findOne({
      isPublished: true,
      "modules.lessons.isFreePreview": true,
    }).sort({ order: 1 });
    if (!doc) return null;
    const course = serializeCourse(doc);
    const lesson = course.modules
      .flatMap((m) => m.lessons)
      .find((l) => l.isFreePreview && l.hasVideo);
    if (!lesson) return null;
    return {
      courseSlug: course.slug,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
    };
  } catch (err) {
    console.error("Failed to load preview lesson for landing page:", err);
    return null;
  }
}

// Landing Page....
export default async function LandingPage() {
  const [courses, preview] = await Promise.all([
    getPublishedCourses(),
    getPreviewLesson(),
  ]);

  // Pick a course to promote: prefer one on sale, then the popular 200-hour, else the first.
  const promoCourse =
    courses.find((c) => c.compareAtPriceUSD && c.compareAtPriceUSD > c.priceUSD) ??
    courses.find((c) => c.slug === "200-hour-yttc") ??
    courses[0] ??
    null;

  return (
    <AuthModalProvider>
      <Navbar />
      <main>
        <Hero />
        <TrustBar />
        <CoursesGrid courses={courses} />
        <SampleLesson preview={preview} />
        <HowItWorks />
        <CompareFormats />
        <Instructors />
        <Testimonials />
        <InstagramFeed />
        <CertificateSection />
        <FaqSection />
        <CtaBanner />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <SpinWheelOffer />
      {promoCourse && <CoursePromoPopup course={promoCourse} />}
    </AuthModalProvider>
  );
}
