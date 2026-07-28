/**
 * Ambient globals installed by third-party <script> tags. These are loaded at
 * runtime by the browser, so TypeScript has no other way to know about them.
 */

interface Grecaptcha {
  /** Runs `cb` once the reCAPTCHA library has finished loading. */
  ready(cb: () => void): void;
  /** Resolves to a one-time token to be verified server-side. */
  execute(siteKey: string, options: { action: string }): Promise<string>;
}

declare global {
  interface Window {
    /** Yandex Metrica — see components/analytics/YandexMetrica.tsx */
    ym?: (counterId: number, method: string, ...args: unknown[]) => void;
    /** Google Tag Manager queue — see app/layout.tsx */
    dataLayer?: Record<string, unknown>[];
    /** Google reCAPTCHA v3 — see lib/recaptcha.ts */
    grecaptcha?: Grecaptcha;
  }
}

export {};
