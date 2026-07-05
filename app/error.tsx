"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
      <p className="mb-2 text-[19px] font-bold text-navy">
        Hari Om <span className="text-saffron">Online</span>
      </p>
      <h1 className="mb-2 text-[22px] font-bold text-navy">
        Something went wrong
      </h1>
      <p className="mb-7 max-w-md text-[13.5px] text-ink-muted">
        {process.env.NODE_ENV === "development"
          ? error.message
          : "An unexpected error occurred. Please try again — if it keeps happening, contact us on WhatsApp."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="cursor-pointer rounded-[10px] bg-saffron px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-saffron-dark"
      >
        Try Again
      </button>
    </main>
  );
}
