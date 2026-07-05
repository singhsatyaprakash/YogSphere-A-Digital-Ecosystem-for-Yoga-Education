"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Field } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export interface SettingsData {
  fxRateINRPerUSD: number;
  schoolName: string;
  supportEmail: string;
  supportPhone: string;
  whatsappCommunityUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  certificateSignatoryName: string;
  certificateSignatoryTitle: string;
}

export function SettingsForm({ initial }: { initial: SettingsData }) {
  const [values, setValues] = useState(initial);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  function set<K extends keyof SettingsData>(key: K, value: SettingsData[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          fxRateINRPerUSD: Number(values.fxRateINRPerUSD),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not save settings", "error");
        return;
      }
      toast("Settings saved");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-[760px] space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Payments</CardTitle>
        </CardHeader>
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="Exchange Rate (INR per 1 USD)" htmlFor="s-fx">
            <Input
              id="s-fx"
              type="number"
              step="0.01"
              min={1}
              value={String(values.fxRateINRPerUSD)}
              onChange={(e) => set("fxRateINRPerUSD", Number(e.target.value))}
              required
            />
            <p className="mt-1.5 text-[11.5px] text-ink-muted">
              Prices are shown in INR and charged in USD via PayPal using this
              rate. Example: ₹45,000 at rate 83.50 → $
              {(45000 / (Number(values.fxRateINRPerUSD) || 83.5)).toFixed(2)}
            </p>
          </Field>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>School Information</CardTitle>
        </CardHeader>
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="School Name">
            <Input
              value={values.schoolName}
              onChange={(e) => set("schoolName", e.target.value)}
            />
          </Field>
          <Field label="Support Email">
            <Input
              type="email"
              value={values.supportEmail}
              onChange={(e) => set("supportEmail", e.target.value)}
            />
          </Field>
          <Field label="Support Phone / WhatsApp">
            <Input
              value={values.supportPhone}
              onChange={(e) => set("supportPhone", e.target.value)}
            />
          </Field>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Community Links</CardTitle>
        </CardHeader>
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="WhatsApp Community URL">
            <Input
              value={values.whatsappCommunityUrl}
              onChange={(e) => set("whatsappCommunityUrl", e.target.value)}
              placeholder="https://chat.whatsapp.com/…"
            />
          </Field>
          <Field label="Instagram URL">
            <Input
              value={values.instagramUrl}
              onChange={(e) => set("instagramUrl", e.target.value)}
            />
          </Field>
          <Field label="Facebook URL">
            <Input
              value={values.facebookUrl}
              onChange={(e) => set("facebookUrl", e.target.value)}
            />
          </Field>
          <Field label="YouTube URL">
            <Input
              value={values.youtubeUrl}
              onChange={(e) => set("youtubeUrl", e.target.value)}
            />
          </Field>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Certificate</CardTitle>
        </CardHeader>
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="Signatory Name">
            <Input
              value={values.certificateSignatoryName}
              onChange={(e) => set("certificateSignatoryName", e.target.value)}
              placeholder="e.g. Yogi Pramod Sahoo"
            />
          </Field>
          <Field label="Signatory Title">
            <Input
              value={values.certificateSignatoryTitle}
              onChange={(e) => set("certificateSignatoryTitle", e.target.value)}
              placeholder="e.g. Founder & Senior Instructor"
            />
          </Field>
        </CardBody>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={busy} size="lg">
          <Save size={16} /> {busy ? "Saving…" : "Save Settings"}
        </Button>
      </div>
    </form>
  );
}
