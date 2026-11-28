"use client";

import { useEffect, useState } from "react";
import { getSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Field } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

export type AuthTab = "login" | "signup";
type View = "form" | "verify" | "forgot" | "reset" | "takeover";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.47.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"
      />
    </svg>
  );
}

export function AuthForm({
  initialTab = "login",
  initialView = "form",
  callbackUrl = "/app",
  onSuccess,
}: {
  initialTab?: AuthTab;
  initialView?: "form" | "forgot";
  callbackUrl?: string;
  onSuccess?: () => void;
}) {
  const [view, setView] = useState<View>(initialView);
  const [tab, setTab] = useState<AuthTab>(initialTab);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const router = useRouter();

  // Resend cooldown countdown.
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function doLogin(
    loginEmail: string,
    loginPassword: string,
    otp?: string
  ) {
    const res = await signIn("credentials", {
      redirect: false,
      email: loginEmail,
      password: loginPassword,
      ...(otp ? { otp } : {}),
    });
    if (res?.error) return false;
    const session = await getSession();
    onSuccess?.();
    router.push(session?.user?.role === "admin" ? "/admin" : callbackUrl);
    router.refresh();
    return true;
  }

  // Login entry point: precheck decides between a normal login, the
  // email-verify flow, or the single-device takeover OTP flow.
  async function startLogin() {
    const res = await fetch("/api/auth/login/precheck", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => null);
    switch (data?.status) {
      case "ok": {
        const ok = await doLogin(email, password);
        if (!ok) setError("Invalid email or password");
        return;
      }
      case "otp_required": {
        setCode("");
        setInfo(null);
        setCooldown(60); // precheck just emailed a code
        setView("takeover");
        return;
      }
      case "unverified": {
        setView("verify");
        setInfo(`We sent a 6-digit code to ${email}.`);
        void requestCode(email);
        return;
      }
      case "invalid":
        setError("Invalid email or password");
        return;
      default:
        setError("Something went wrong. Please try again.");
    }
  }

  // Complete a single-device takeover: log in with the OTP, which signs out
  // the other device.
  async function handleTakeover(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const ok = await doLogin(email, password, code);
      if (!ok) setError("Invalid or expired code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  // Resend the takeover code by re-running the precheck (re-verifies password
  // then re-emails; the 60s cooldown is enforced server-side).
  async function requestTakeoverCode() {
    setCooldown(60);
    await fetch("/api/auth/login/precheck", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }).catch(() => {});
  }

  async function requestCode(target: string) {
    setCooldown(60);
    await fetch("/api/auth/verify/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: target }),
    }).catch(() => {});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (tab === "signup") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setError(data?.error ?? "Registration failed");
          return;
        }
        if (data?.requiresVerification) {
          setView("verify");
          setInfo(`We sent a 6-digit code to ${email}.`);
          setCooldown(60); // register already sent a code
          return;
        }
      }
      await startLogin();
    } finally {
      setBusy(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Verification failed");
        return;
      }
      // Verified — log in if we have the password, else send them to login.
      if (password) {
        const ok = await doLogin(email, password);
        if (!ok) setError("Invalid email or password");
      } else {
        setView("form");
        setTab("login");
        setCode("");
        setInfo("Email verified. Please log in.");
      }
    } finally {
      setBusy(false);
    }
  }

  function openVerifyFromLogin() {
    setError(null);
    if (!email.trim()) {
      setError("Enter your email first, then verify.");
      return;
    }
    setView("verify");
    setInfo(`We sent a 6-digit code to ${email}.`);
    void requestCode(email);
  }

  async function handleGoogle() {
    setError(null);
    const loginCallback = `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`;
    await signIn("google", { callbackUrl: loginCallback });
  }

  async function requestResetCode(target: string) {
    setCooldown(60);
    await fetch("/api/auth/password/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: target }),
    }).catch(() => {});
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await requestResetCode(email);
      setView("reset");
      setInfo(`If an account exists for ${email}, we've sent a reset code.`);
    } finally {
      setBusy(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, password: newPassword }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Reset failed");
        return;
      }
      // Password changed — log straight in with the new password. The reset
      // cleared any other active session, so no takeover OTP is needed.
      const ok = await doLogin(email, newPassword);
      if (!ok) setError("Please log in with your new password.");
    } finally {
      setBusy(false);
    }
  }

  function backToLogin() {
    setView("form");
    setTab("login");
    setError(null);
    setInfo(null);
    setCode("");
    setNewPassword("");
  }

  // ── Single-device takeover view ──────────────────────────────
  if (view === "takeover") {
    return (
      <div>
        <h2 className="mb-1 font-serif text-[26px] font-medium text-navy">
          Sign in on this device
        </h2>
        <p className="mb-5 text-[13px] text-ink-muted">
          Your account is already signed in on another device. Enter the 6-digit
          code we emailed to <strong>{email}</strong> to sign out that device and
          continue here.
        </p>

        <form onSubmit={handleTakeover} className="space-y-4">
          <Field label="Sign-in code" htmlFor="takeover-code">
            <Input
              id="takeover-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              className="text-center text-[22px] font-semibold tracking-[0.5em]"
              required
            />
          </Field>

          {info && (
            <p className="rounded-[9px] bg-plum-soft px-3 py-2 text-[12.5px] font-medium text-plum-dark">
              {info}
            </p>
          )}
          {error && (
            <p className="rounded-[9px] bg-[#fbe7e6] px-3 py-2 text-[12.5px] font-medium text-[#b0413e]">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={busy || code.length !== 6}
            className="w-full"
            size="lg"
          >
            {busy ? "Signing in…" : "Sign out other device & continue"}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-[12.5px]">
          <button
            type="button"
            onClick={backToLogin}
            className="cursor-pointer font-medium text-ink-muted hover:text-navy"
          >
            ← Cancel
          </button>
          <button
            type="button"
            disabled={cooldown > 0}
            onClick={() => void requestTakeoverCode()}
            className="cursor-pointer font-semibold text-plum hover:text-plum-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
          </button>
        </div>
      </div>
    );
  }

  // ── Verify view ──────────────────────────────────────────────
  if (view === "verify") {
    return (
      <div>
        <h2 className="mb-1 font-serif text-[26px] font-medium text-navy">
          Verify your email
        </h2>
        <p className="mb-5 text-[13px] text-ink-muted">
          Enter the 6-digit code we emailed you. It expires in 10 minutes.
        </p>

        <form onSubmit={handleVerify} className="space-y-4">
          <Field label="Verification code" htmlFor="auth-code">
            <Input
              id="auth-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              className="text-center text-[22px] font-semibold tracking-[0.5em]"
              required
            />
          </Field>

          {info && (
            <p className="rounded-[9px] bg-plum-soft px-3 py-2 text-[12.5px] font-medium text-plum-dark">
              {info}
            </p>
          )}
          {error && (
            <p className="rounded-[9px] bg-[#fbe7e6] px-3 py-2 text-[12.5px] font-medium text-[#b0413e]">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={busy || code.length !== 6}
            className="w-full"
            size="lg"
          >
            {busy ? "Verifying…" : "Verify & Continue"}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-[12.5px]">
          <button
            type="button"
            onClick={() => {
              setView("form");
              setError(null);
              setInfo(null);
              setCode("");
            }}
            className="cursor-pointer font-medium text-ink-muted hover:text-navy"
          >
            ← Back
          </button>
          <button
            type="button"
            disabled={cooldown > 0}
            onClick={() => void requestCode(email)}
            className="cursor-pointer font-semibold text-plum hover:text-plum-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
          </button>
        </div>
      </div>
    );
  }

  // ── Forgot password: request code ────────────────────────────
  if (view === "forgot") {
    return (
      <div>
        <h2 className="mb-1 font-serif text-[26px] font-medium text-navy">
          Forgot password?
        </h2>
        <p className="mb-5 text-[13px] text-ink-muted">
          Enter your email and we&apos;ll send you a 6-digit reset code.
        </p>

        <form onSubmit={handleForgot} className="space-y-4">
          <Field label="Email" htmlFor="forgot-email">
            <Input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </Field>

          {info && (
            <p className="rounded-[9px] bg-plum-soft px-3 py-2 text-[12.5px] font-medium text-plum-dark">
              {info}
            </p>
          )}
          {error && (
            <p className="rounded-[9px] bg-[#fbe7e6] px-3 py-2 text-[12.5px] font-medium text-[#b0413e]">
              {error}
            </p>
          )}

          <Button type="submit" disabled={busy} className="w-full" size="lg">
            {busy ? "Sending…" : "Send reset code"}
          </Button>
        </form>

        <div className="mt-4 text-[12.5px]">
          <button
            type="button"
            onClick={backToLogin}
            className="cursor-pointer font-medium text-ink-muted hover:text-navy"
          >
            ← Back to log in
          </button>
        </div>
      </div>
    );
  }

  // ── Forgot password: enter code + new password ───────────────
  if (view === "reset") {
    return (
      <div>
        <h2 className="mb-1 font-serif text-[26px] font-medium text-navy">
          Reset your password
        </h2>
        <p className="mb-5 text-[13px] text-ink-muted">
          Enter the 6-digit code we emailed you and choose a new password.
        </p>

        <form onSubmit={handleReset} className="space-y-4">
          <Field label="Reset code" htmlFor="reset-code">
            <Input
              id="reset-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              className="text-center text-[22px] font-semibold tracking-[0.5em]"
              required
            />
          </Field>
          <Field label="New password" htmlFor="reset-password">
            <Input
              id="reset-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 characters"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </Field>

          {info && (
            <p className="rounded-[9px] bg-plum-soft px-3 py-2 text-[12.5px] font-medium text-plum-dark">
              {info}
            </p>
          )}
          {error && (
            <p className="rounded-[9px] bg-[#fbe7e6] px-3 py-2 text-[12.5px] font-medium text-[#b0413e]">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={busy || code.length !== 6 || newPassword.length < 8}
            className="w-full"
            size="lg"
          >
            {busy ? "Resetting…" : "Reset password & continue"}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-[12.5px]">
          <button
            type="button"
            onClick={backToLogin}
            className="cursor-pointer font-medium text-ink-muted hover:text-navy"
          >
            ← Back to log in
          </button>
          <button
            type="button"
            disabled={cooldown > 0}
            onClick={() => void requestResetCode(email)}
            className="cursor-pointer font-semibold text-plum hover:text-plum-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
          </button>
        </div>
      </div>
    );
  }

  // ── Login / Signup view ──────────────────────────────────────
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
              setInfo(null);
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

      {/* Google */}
      <Button
        type="button"
        variant="white"
        size="lg"
        onClick={handleGoogle}
        className="w-full border border-sand"
      >
        <GoogleIcon />
        Continue with Google
      </Button>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-sand" />
        <span className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
          or
        </span>
        <span className="h-px flex-1 bg-sand" />
      </div>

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

        {tab === "login" && (
          <div className="-mt-2 text-right">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setInfo(null);
                setView("forgot");
              }}
              className="cursor-pointer text-[12.5px] font-medium text-plum hover:text-plum-dark"
            >
              Forgot password?
            </button>
          </div>
        )}

        {info && (
          <p className="rounded-[9px] bg-plum-soft px-3 py-2 text-[12.5px] font-medium text-plum-dark">
            {info}
          </p>
        )}
        {error && (
          <div className="rounded-[9px] bg-[#fbe7e6] px-3 py-2 text-[12.5px] font-medium text-[#b0413e]">
            <p>{error}</p>
            {tab === "login" && (
              <button
                type="button"
                onClick={openVerifyFromLogin}
                className="mt-1 cursor-pointer font-semibold text-plum underline hover:text-plum-dark"
              >
                Haven&apos;t verified your email? Verify now →
              </button>
            )}
          </div>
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
