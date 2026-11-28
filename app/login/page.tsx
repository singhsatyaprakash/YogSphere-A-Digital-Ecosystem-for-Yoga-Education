import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthForm } from "@/components/landing/AuthForm";

// noindex rather than a robots.txt Disallow: a blocked URL can still be indexed
// (bare, with no snippet) if anything links to it, whereas a crawlable noindex
// keeps it out for good. Nothing here is worth ranking, and signed-in visitors
// are redirected away before render anyway.
export const metadata: Metadata = {
  title: "Log In",
  robots: { index: false, follow: true },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; tab?: string; reason?: string }>;
}) {
  const { callbackUrl, tab, reason } = await searchParams;
  const session = await auth();
  if (session?.user) {
    if (session.user.role === "admin") redirect("/admin");

    const destination = callbackUrl
      ? new URL(callbackUrl, "http://localhost")
      : new URL("/app", "http://localhost");
    redirect(
      destination.origin === "http://localhost"
        ? `${destination.pathname}${destination.search}${destination.hash}`
        : "/app"
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10">
      <Link href="/" className="mb-8 text-2xl font-bold text-navy">
        YogSphere <span className="text-plum">Online</span>
      </Link>
      {reason === "another-device" && (
        <div className="mb-4 w-full max-w-[400px] rounded-[14px] border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-800">
          You were signed out because your account was opened on another device.
          Only one device can be signed in at a time.
        </div>
      )}
      <div className="w-full max-w-[400px] rounded-[20px] border border-sand bg-white p-8 shadow-card-lg">
        <AuthForm
          initialTab={tab === "signup" ? "signup" : "login"}
          callbackUrl={callbackUrl ?? "/app"}
        />
      </div>
      <p className="mt-6 text-[13px] text-ink-muted">
        <Link href="/" className="hover:text-plum-dark">
          ← Back to home
        </Link>
      </p>
    </main>
  );
}
