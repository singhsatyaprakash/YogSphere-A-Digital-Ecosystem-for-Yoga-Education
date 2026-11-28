import type { Metadata } from "next";
import { Rubik, Cormorant_Garamond } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import ContentProtection from "@/components/ContentProtection";
import { YandexMetrica } from "@/components/analytics/YandexMetrica";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Every tag is feature-flagged by the presence of its env var, so an unset id
// simply means the tag never renders — that keeps local browsing out of the
// client's reports. GA4 is loaded directly *and* GTM is loaded alongside it;
// deliberately do not also add a GA4 tag inside the GTM container, or every
// pageview is counted twice.
const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
const yandexId = process.env.NEXT_PUBLIC_YANDEX_METRICA_ID;

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  // Resolves every relative canonical and Open Graph image below into an
  // absolute URL. Without it Next.js emits <link rel="canonical" href="/about">,
  // which crawlers ignore, and warns that OG images fall back to localhost.
  //
  // Note there is deliberately no `alternates` default here: metadata merges by
  // top-level key, so a canonical set on the root layout would be inherited by
  // every page that doesn't declare its own — pointing the whole site at "/".
  // Each public page sets its own canonical instead.
  metadataBase: new URL(siteUrl()),
  title: {
    default: "YogSphere Online — Yoga Teacher Training from Rishikesh",
    template: "%s | YogSphere Online",
  },
  description:
    "Become a certified yoga teacher, anywhere in the world. Yoga Alliance recognized teacher training courses from YogSphere Yoga Vidya School, Rishikesh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${rubik.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <ContentProtection />
        <SessionProvider>{children}</SessionProvider>
        {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
        {gtmId ? <GoogleTagManager gtmId={gtmId} /> : null}
        {/* <GoogleTagManager> renders only the JS half of the snippet, so the
            no-JS iframe is added by hand to match what GTM hands you. */}
        {gtmId ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        ) : null}
        {yandexId ? <YandexMetrica counterId={yandexId} /> : null}
      </body>
    </html>
  );
}
