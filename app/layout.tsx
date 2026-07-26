import type { Metadata } from "next";
import { Rubik, Cormorant_Garamond } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { GoogleAnalytics } from "@next/third-parties/google";
import ContentProtection from "@/components/ContentProtection";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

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
    default: "Hari Om Online — Yoga Teacher Training from Rishikesh",
    template: "%s | Hari Om Online",
  },
  description:
    "Become a certified yoga teacher, anywhere in the world. Yoga Alliance recognized teacher training courses from Hari Om Yoga Vidya School, Rishikesh.",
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
      </body>
    </html>
  );
}
