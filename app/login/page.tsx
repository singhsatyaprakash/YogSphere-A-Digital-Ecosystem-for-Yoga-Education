import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthForm } from "@/components/landing/AuthForm";

export const metadata: Metadata = { title: "Log In" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; tab?: string }>;
}) {
  const { callbackUrl, tab } = await searchParams;
  const session = await auth();
  if (session?.user) {
    redirect(session.user.role === "admin" ? "/admin" : "/app");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10">
      <Link href="/" className="mb-8 text-2xl font-bold text-navy">
        Hari Om <span className="text-saffron">Online</span>
      </Link>
      <div className="w-full max-w-[400px] rounded-[20px] border border-sand bg-white p-8 shadow-card-lg">
        <AuthForm
          initialTab={tab === "signup" ? "signup" : "login"}
          callbackUrl={callbackUrl ?? "/app"}
        />
      </div>
      <p className="mt-6 text-[13px] text-ink-muted">
        <Link href="/" className="hover:text-saffron-dark">
          ← Back to home
        </Link>
      </p>
    </main>
  );
}
