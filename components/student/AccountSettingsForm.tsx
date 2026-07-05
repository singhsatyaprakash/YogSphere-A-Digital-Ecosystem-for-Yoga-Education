"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Field } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function AccountSettingsForm({
  initialName,
  email,
  initialPhone,
}: {
  initialName: string;
  email: string;
  initialPhone: string;
}) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busyProfile, setBusyProfile] = useState(false);
  const [busyPassword, setBusyPassword] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusyProfile(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not save profile", "error");
        return;
      }
      toast("Profile updated");
      router.refresh();
    } finally {
      setBusyProfile(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setBusyPassword(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not change password", "error");
        return;
      }
      toast("Password changed");
      setCurrentPassword("");
      setNewPassword("");
    } finally {
      setBusyPassword(false);
    }
  }

  return (
    <div className="mx-auto max-w-[680px] space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardBody>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name" htmlFor="set-name">
                <Input
                  id="set-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                />
              </Field>
              <Field label="Email" htmlFor="set-email">
                <Input id="set-email" value={email} disabled />
              </Field>
              <Field label="Phone / WhatsApp" htmlFor="set-phone">
                <Input
                  id="set-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91…"
                />
              </Field>
            </div>
            <Button type="submit" disabled={busyProfile}>
              <Save size={15} /> {busyProfile ? "Saving…" : "Save Profile"}
            </Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
        </CardHeader>
        <CardBody>
          <form onSubmit={savePassword} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Current Password" htmlFor="set-curpass">
                <Input
                  id="set-curpass"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </Field>
              <Field label="New Password" htmlFor="set-newpass">
                <Input
                  id="set-newpass"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="Min. 8 characters"
                  required
                />
              </Field>
            </div>
            <Button type="submit" variant="navy" disabled={busyPassword}>
              {busyPassword ? "Updating…" : "Update Password"}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
