import { AuthModalProvider } from "@/components/landing/AuthModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { FloatingWhatsApp } from "@/components/landing/FloatingWhatsApp";

/**
 * Shared chrome for every page in the (legal) route group. The parentheses make
 * this a route group — it does NOT appear in the URL, so pages resolve at
 * /privacy-policy, /terms-and-conditions, etc.
 */
export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthModalProvider>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <FloatingWhatsApp />
    </AuthModalProvider>
  );
}
