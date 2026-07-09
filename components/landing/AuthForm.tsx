"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Field } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

export type AuthTab = "login" | "signup";

export function AuthForm({
  initialTab = "login",
  callbackUrl = "/app",
  onSuccess,
}: {
  initialTab?: AuthTab;
  callbackUrl?: string;
  onSuccess?: () => void;
}) {
  const [tab, setTab] = useState<AuthTab>(initialTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function doLogin(loginEmail: string, loginPassword: string) {
    const res = await signIn("credentials", {
      redirect: false,
      email: loginEmail,
      password: loginPassword,
    });
    if (res?.error) {
      setError("Invalid email or password");
      return false;
    }
    onSuccess?.();
    router.push(callbackUrl);
    router.refresh();
    return true;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (tab === "signup") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          setError(data?.error ?? "Registration failed");
          return;
        }
      }
      await doLogin(email, password);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {/* Tab switcher */}
      <div className="mb-6 flex rounded-[10px] bg-navy-soft p-1">
        {(["login", "signup"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTab(t);
              setError(null);
            }}
            className={cn(
              "flex-1 cursor-pointer rounded-[8px] py-2 text-[13px] font-semibold transition-all",
              tab === t
                ? "bg-white text-navy shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                : "text-ink-muted hover:text-navy"
            )}
          >
            {t === "login" ? "Log In" : "Sign Up"}
          </button>
        ))}
      </div>

      <h2 className="mb-1 font-serif text-[26px] font-medium text-navy">
        {tab === "login" ? "Welcome back" : "Start Your Journey"}
      </h2>
      <p className="mb-5 text-[13px] text-ink-muted">
        {tab === "login"
          ? "Log in to continue your practice."
          : "Create your account to begin learning."}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {tab === "signup" && (
          <Field label="Full Name" htmlFor="auth-name">
            <Input
              id="auth-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              autoComplete="name"
              required
            />
          </Field>
        )}
        <Field label="Email" htmlFor="auth-email">
          <Input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </Field>
        <Field label="Password" htmlFor="auth-password">
          <Input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={tab === "signup" ? "Min. 8 characters" : "Your password"}
            autoComplete={tab === "signup" ? "new-password" : "current-password"}
            minLength={tab === "signup" ? 8 : undefined}
            required
          />
        </Field>

        {error && (
          <p className="rounded-[9px] bg-[#fbe7e6] px-3 py-2 text-[12.5px] font-medium text-[#b0413e]">
            {error}
          </p>
        )}

        <Button type="submit" disabled={busy} className="w-full" size="lg">
          {busy
            ? "Please wait…"
            : tab === "login"
              ? "Log In"
              : "Create Account"}
        </Button>
      </form>
    </div>
  );
}
