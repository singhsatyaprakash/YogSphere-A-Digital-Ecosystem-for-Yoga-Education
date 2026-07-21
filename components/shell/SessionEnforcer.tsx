"use client";

import { useEffect, useRef } from "react";
import { signOut } from "next-auth/react";

const POLL_MS = 45_000;

/**
 * Single-device guard (client half). Periodically asks the server whether this
 * device is still the account's active session; if not, signs out. This catches
 * an idle tab whose session was superseded by a login elsewhere, without waiting
 * for the next navigation (the server layout handles the navigation case).
 * Renders nothing.
 */
export function SessionEnforcer() {
  const kicked = useRef(false);

  useEffect(() => {
    async function check() {
      if (kicked.current) return;
      try {
        const res = await fetch("/api/auth/session-status", {
          cache: "no-store",
        });
        // 401 => already signed out elsewhere; anything non-active => superseded.
        const superseded =
          res.status === 401 || (res.ok && (await res.json()).active === false);
        if (superseded) {
          kicked.current = true;
          signOut({ callbackUrl: "/login?reason=another-device" });
        }
      } catch {
        // Network hiccup — ignore and retry on the next tick.
      }
    }

    const id = setInterval(check, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return null;
}
