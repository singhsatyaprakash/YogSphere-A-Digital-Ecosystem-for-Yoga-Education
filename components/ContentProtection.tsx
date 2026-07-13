"use client";

import { useEffect } from "react";

/**
 * Light content-protection deterrent:
 *  - blocks the right-click context menu
 *  - blocks common dev-tools / view-source / save keyboard shortcuts
 *
 * IMPORTANT: This is only a deterrent. There is no reliable way to actually
 * prevent a user from opening dev tools — they can use the browser menu,
 * disable JavaScript, use `view-source:`, or a proxy. For real protection of
 * videos/images, use server-side measures (signed URLs, DRM, watermarking).
 */
export default function ContentProtection() {
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();

    const handleKeyDown = (e: KeyboardEvent) => {
      // `e.key` can be undefined for synthetic events (browser autofill, IME
      // composition), which would otherwise throw on `.toLowerCase()`.
      if (!e.key) return;
      const key = e.key.toLowerCase();

      // F12 — open dev tools
      if (key === "f12") {
        e.preventDefault();
        return;
      }

      // Ctrl/Cmd + Shift + I/J/C — dev tools / console / inspect
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].includes(key)) {
        e.preventDefault();
        return;
      }

      // Ctrl/Cmd + U — view source ; Ctrl/Cmd + S — save page
      if ((e.ctrlKey || e.metaKey) && ["u", "s"].includes(key)) {
        e.preventDefault();
        return;
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return null;
}
