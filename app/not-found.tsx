import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
      <p className="mb-2 text-[19px] font-bold text-navy">
        Hari Om <span className="text-saffron">Online</span>
      </p>
      <h1 className="mb-2 text-[64px] font-bold leading-none text-navy">404</h1>
      <p className="mb-7 max-w-sm text-[14px] text-ink-muted">
        The page you&apos;re looking for has wandered off to the Himalayas.
        Let&apos;s bring you back.
      </p>
      <Link
        href="/"
        className="rounded-[10px] bg-saffron px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-saffron-dark"
      >
        Back to Home
      </Link>
    </main>
  );
}
