"use client";

import { Button } from "@/components/ui/Button";

export function PrintButton({ children }: { children: React.ReactNode }) {
  return (
    <Button variant="navy" size="sm" onClick={() => window.print()}>
      {children}
    </Button>
  );
}
