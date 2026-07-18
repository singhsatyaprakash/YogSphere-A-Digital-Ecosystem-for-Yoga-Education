"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, Camera } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function RequestCertificateButton({
  courseId,
  hasProfileImage,
}: {
  courseId: string;
  hasProfileImage: boolean;
}) {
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

  // A profile photo is required before a certificate can be requested.
  if (!hasProfileImage) {
    return (
      <div className="space-y-2">
        <p className="text-[12px] text-ink-muted">
          Add a profile photo to request your certificate.
        </p>
        <Link href="/app/settings">
          <Button size="sm" variant="ghost">
            <Camera size={14} /> Add profile photo
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <Button size="sm" onClick={handleRequest} disabled={busy}>
      <Award size={14} /> {busy ? "Requesting…" : "Request Certificate"}
    </Button>
  );
}
