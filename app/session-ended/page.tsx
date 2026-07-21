"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";

/**
 * Public interstitial reached when a student's device is superseded by a newer
 * login (single-device guard). The stale device still holds a valid session
 * cookie, so a plain redirect to /login would just bounce back to /app. We must
 * actually clear the cookie — signOut() does that, then lands on /login with a
 * short explanation.
 */
export default function SessionEndedPage() {
  useEffect(() => {
    signOut({ callbackUrl: "/login?reason=another-device" });
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
      <div className="w-full max-w-[400px] rounded-[20px] border border-sand bg-white p-8 shadow-card-lg">
        <p className="text-lg font-semibold text-navy">Signing you out…</p>
        <p className="mt-2 text-[14px] text-ink-muted">
          Your account was opened on another device.
        </p>
      </div>
    </main>
  );
}
