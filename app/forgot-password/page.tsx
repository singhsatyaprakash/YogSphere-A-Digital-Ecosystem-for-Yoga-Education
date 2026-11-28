import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthForm } from "@/components/landing/AuthForm";

// See the note in app/login/page.tsx — noindex, not a robots.txt Disallow.
export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: true },
};

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const session = await auth();
  if (session?.user) {
    redirect(session.user.role === "admin" ? "/admin" : "/app");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10">
      <Link href="/" className="mb-8 text-2xl font-bold text-navy">
        YogSphere <span className="text-plum">Online</span>
      </Link>
      <div className="w-full max-w-[400px] rounded-[20px] border border-sand bg-white p-8 shadow-card-lg">
        <AuthForm initialView="forgot" callbackUrl={callbackUrl ?? "/app"} />
      </div>
      <p className="mt-6 text-[13px] text-ink-muted">
        <Link href="/login" className="hover:text-plum-dark">
          ← Back to log in
        </Link>
      </p>
    </main>
  );
}
