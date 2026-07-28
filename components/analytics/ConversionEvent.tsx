"use client";

import { useEffect, useRef } from "react";

/**
 * Pushes a named event onto the GTM dataLayer once, on mount.
 *
 * This gives Tag Manager a clean, explicit conversion trigger ("Custom Event"
 * → contact_form_submitted) instead of the client having to match on the
 * /thank-you URL, which would also fire if someone simply bookmarked the page.
 * Harmless when GTM is not loaded — the array is created and left alone.
 */
export function ConversionEvent({ event }: { event: string }) {
  const fired = useRef(false);

  useEffect(() => {
    // React runs effects twice in dev StrictMode; guard so the event is not
    // double-counted while testing.
    if (fired.current) return;
    fired.current = true;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event });
  }, [event]);

  return null;
}
