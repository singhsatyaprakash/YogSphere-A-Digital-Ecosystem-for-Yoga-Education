import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { serializeCourseCard, type CourseCardData } from "@/lib/serializers";
import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { Hero, TrustBar } from "@/components/landing/Hero";
import { CoursesGrid } from "@/components/landing/CoursesGrid";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Instructors } from "@/components/landing/Instructors";
import { Testimonials } from "@/components/landing/Testimonials";
import { CertificateSection } from "@/components/landing/CertificateSection";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { Footer } from "@/components/landing/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsApp";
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

export default async function LandingPage() {
  const courses = await getPublishedCourses();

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
        <HowItWorks />
        <Instructors />
        <Testimonials />
        <CertificateSection />
        <CtaBanner />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <SpinWheelOffer />
      {promoCourse && <CoursePromoPopup course={promoCourse} />}
    </AuthModalProvider>
  );
}
