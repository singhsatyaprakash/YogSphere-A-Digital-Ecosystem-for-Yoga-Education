"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function CertificateActions({ certId }: { certId: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function act(action: "approve" | "reject") {
    if (
      action === "reject" &&
      !window.confirm("Reject this certificate request?")
    )
      return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/certificates/${certId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Action failed", "error");
        return;
      }
      toast(
        action === "approve"
          ? `Approved — ${data.certificate.certificateNo} issued`
          : "Request rejected"
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="flex gap-2">
      <Button size="sm" variant="green" disabled={busy} onClick={() => act("approve")}>
        <Check size={13} /> Approve & Issue
      </Button>
      <Button size="sm" variant="ghost" disabled={busy} onClick={() => act("reject")}>
        <X size={13} /> Reject
      </Button>
    </span>
  );
}
