"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Award } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function RequestCertificateButton({ courseId }: { courseId: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function handleRequest() {
    setBusy(true);
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not request certificate", "error");
        return;
      }
      toast("Certificate requested — our team will review it shortly");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button size="sm" onClick={handleRequest} disabled={busy}>
      <Award size={14} /> {busy ? "Requesting…" : "Request Certificate"}
    </Button>
  );
}
