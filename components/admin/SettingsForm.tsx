"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Select, Field } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { formatINR, formatUSD, usdToInr } from "@/lib/utils";

export interface SettingsData {
  schoolName: string;
  supportEmail: string;
  supportPhone: string;
  whatsappCommunityUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  certificateSignatoryName: string;
  certificateSignatoryTitle: string;
  platformFeeType: "none" | "percent" | "fixed";
  platformFeeValue: number;
  platformFeeLabel: string;
  usdToInrRate: number;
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
        body: JSON.stringify(values),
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

      <Card>
        <CardHeader>
          <CardTitle>Platform Fee</CardTitle>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-[12.5px] text-ink-muted">
            An extra charge added on top of the course price at checkout. A
            percentage fee is applied after any coupon discount.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Fee Type">
              <Select
                value={values.platformFeeType}
                onChange={(e) =>
                  set(
                    "platformFeeType",
                    e.target.value as SettingsData["platformFeeType"]
                  )
                }
              >
                <option value="none">None (disabled)</option>
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed ($)</option>
              </Select>
            </Field>
            <Field
              label={
                values.platformFeeType === "fixed" ? "Amount ($)" : "Percent (%)"
              }
            >
              <Input
                type="number"
                min={0}
                step={values.platformFeeType === "fixed" ? 0.01 : 1}
                value={values.platformFeeValue}
                onChange={(e) =>
                  set(
                    "platformFeeValue",
                    e.target.value === "" ? 0 : Number(e.target.value)
                  )
                }
                disabled={values.platformFeeType === "none"}
              />
            </Field>
            <Field label="Label (shown to buyer)">
              <Input
                value={values.platformFeeLabel}
                onChange={(e) => set("platformFeeLabel", e.target.value)}
                placeholder="Platform fee"
              />
            </Field>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payments</CardTitle>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-[12.5px] text-ink-muted">
            Course prices are stored in US Dollars. Razorpay settles in rupees,
            so this rate converts the checkout total to ₹ at the moment of
            payment. Leave it at 0 to hide Razorpay and offer PayPal only.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="USD → INR Rate">
              <Input
                type="number"
                min={0}
                step={0.01}
                value={values.usdToInrRate}
                onChange={(e) =>
                  set(
                    "usdToInrRate",
                    e.target.value === "" ? 0 : Number(e.target.value)
                  )
                }
                placeholder="e.g. 88"
              />
            </Field>
            <div className="sm:col-span-2 sm:self-end sm:pb-2.5">
              <p className="text-[12.5px] text-ink-muted">
                {values.usdToInrRate > 0 ? (
                  <>
                    A{" "}
                    <span className="font-semibold text-navy">
                      {formatUSD(49)}
                    </span>{" "}
                    course is charged{" "}
                    <span className="font-semibold text-navy">
                      {formatINR(usdToInr(49, values.usdToInrRate))}
                    </span>{" "}
                    on Razorpay.
                  </>
                ) : (
                  "Razorpay checkout is currently disabled."
                )}
              </p>
            </div>
          </div>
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
