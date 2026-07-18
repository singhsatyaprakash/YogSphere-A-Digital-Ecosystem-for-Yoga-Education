"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Camera, Trash2 } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Field } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { useToast } from "@/components/ui/Toast";
import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_BYTES } from "@/lib/avatar";

export function AccountSettingsForm({
  initialName,
  email,
  initialPhone,
  initialAvatarUrl,
}: {
  initialName: string;
  email: string;
  initialPhone: string;
  initialAvatarUrl?: string;
}) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busyProfile, setBusyProfile] = useState(false);
  const [busyPassword, setBusyPassword] = useState(false);

  const [avatarSrc, setAvatarSrc] = useState<string | undefined>(
    initialAvatarUrl
  );
  const [busyAvatar, setBusyAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  const router = useRouter();
  const { toast } = useToast();

  function setPreview(url: string | undefined) {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (url) objectUrlRef.current = url;
    setAvatarSrc(url);
  }

  async function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES[file.type]) {
      toast("Please choose a JPEG, PNG or WebP image", "error");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast("Image must be 4 MB or smaller", "error");
      return;
    }

    const previousSrc = avatarSrc;
    setPreview(URL.createObjectURL(file));
    setBusyAvatar(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/account/avatar", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Upload failed", "error");
        setPreview(undefined);
        setAvatarSrc(previousSrc);
        return;
      }
      toast("Profile photo updated");
      router.refresh();
    } finally {
      setBusyAvatar(false);
    }
  }

  async function removePhoto() {
    if (!window.confirm("Remove your profile photo?")) return;
    setBusyAvatar(true);
    try {
      const res = await fetch("/api/account/avatar", { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast(data.error ?? "Could not remove photo", "error");
        return;
      }
      setPreview(undefined);
      toast("Profile photo removed");
      router.refresh();
    } finally {
      setBusyAvatar(false);
    }
  }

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
          <CardTitle>Profile Photo</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="flex items-center gap-5">
            <Avatar name={name} src={avatarSrc} size="xl" tone="plum" />
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busyAvatar}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera size={15} />
                  {busyAvatar ? "Uploading…" : "Upload photo"}
                </Button>
                {avatarSrc && (
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busyAvatar}
                    onClick={removePhoto}
                    className="text-red-600 hover:border-red-300"
                  >
                    <Trash2 size={15} /> Remove
                  </Button>
                )}
              </div>
              <p className="text-[12px] text-ink-muted">
                JPEG, PNG or WebP · up to 4 MB
              </p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={onSelectFile}
          />
        </CardBody>
      </Card>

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
