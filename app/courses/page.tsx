import type { Metadata } from "next";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { serializeCourseCard, type CourseCardData } from "@/lib/serializers";
import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { PageHero } from "@/components/landing/PageHero";
import { CoursesGrid } from "@/components/landing/CoursesGrid";
import { Footer } from "@/components/landing/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsApp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Courses",
  description:
    "Explore YogSphere Yoga Vidya School's online yoga teacher training and specialty courses — 100/200/300-Hour YTTC, Meditation & Pranayama, and Ayurveda.",
  alternates: { canonical: "/courses" },
};

async function getPublishedCourses(): Promise<CourseCardData[]> {
  try {
    await dbConnect();
    const docs = await Course.find({ isPublished: true }).sort({ order: 1 });
    return docs.map(serializeCourseCard);
  } catch (err) {
    console.error("Failed to load courses for courses page:", err);
    return [];
  }
}

export default async function AllCoursesPage() {
  const courses = await getPublishedCourses();

  return (
    <AuthModalProvider>
      <Navbar />
      <main>
        <PageHero
          eyebrow="Yoga Alliance Certified"
          title="Explore Our Courses"
          subtitle="From your first 100 hours to advanced certification — plus meditation, pranayama and Ayurveda tracks. Learn authentic yoga from Rishikesh, anywhere in the world."
        />
        <CoursesGrid courses={courses} />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </AuthModalProvider>
  );
}
