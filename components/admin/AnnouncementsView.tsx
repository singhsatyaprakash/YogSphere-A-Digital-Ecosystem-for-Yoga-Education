"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Megaphone, Pin, Send, Trash2 } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Textarea, Select, Field } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  audience: string;
  pinned: boolean;
  createdAt: string;
}

export function AnnouncementsView({
  announcements,
  courseOptions,
}: {
  announcements: AnnouncementItem[];
  courseOptions: { id: string; title: string }[];
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("all");
  const [pinned, setPinned] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, audience, pinned }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not publish", "error");
        return;
      }
      toast("Announcement published");
      setTitle("");
      setBody("");
      setPinned(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this announcement?")) return;
    const res = await fetch(`/api/admin/announcements/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast("Announcement deleted");
      router.refresh();
    } else {
      toast("Delete failed", "error");
    }
  }

  const audienceLabel = (a: string) =>
    a === "all"
      ? "All students"
      : courseOptions.find((c) => c.id === a)?.title ?? "One course";

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      {/* Compose */}
      <Card className="self-start">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone size={16} className="text-saffron" /> New Announcement
          </CardTitle>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSend} className="space-y-4">
            <Field label="Send To" htmlFor="ann-aud">
              <Select
                id="ann-aud"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              >
                <option value="all">All students</option>
                {courseOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Subject" htmlFor="ann-title">
              <Input
                id="ann-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                minLength={2}
                placeholder="e.g. New module released"
              />
            </Field>
            <Field label="Message" htmlFor="ann-body">
              <Textarea
                id="ann-body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                minLength={2}
                rows={5}
              />
            </Field>
            <label className="flex items-center gap-2 text-[12.5px] font-medium text-ink-soft">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="size-3.5 accent-saffron"
              />
              Pin to top of student dashboard
            </label>
            <Button type="submit" disabled={busy} className="w-full">
              <Send size={15} /> {busy ? "Publishing…" : "Publish"}
            </Button>
          </form>
        </CardBody>
      </Card>

      {/* History */}
      <Card>
        <CardHeader>
          <CardTitle>Sent History</CardTitle>
        </CardHeader>
        <CardBody className="space-y-4">
          {announcements.length === 0 ? (
            <p className="text-[13px] text-ink-muted">
              Nothing published yet.
            </p>
          ) : (
            announcements.map((a) => (
              <div
                key={a.id}
                className="flex items-start justify-between gap-3 border-b border-sand pb-4 last:border-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="mb-0.5 flex items-center gap-2">
                    {a.pinned && <Pin size={13} className="shrink-0 text-saffron" />}
                    <p className="truncate text-[13.5px] font-bold text-navy">
                      {a.title}
                    </p>
                  </div>
                  <p className="mb-1 line-clamp-2 text-[12.5px] text-ink-soft">
                    {a.body}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {audienceLabel(a.audience)} · {formatDate(a.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Delete announcement"
                  onClick={() => handleDelete(a.id)}
                  className="shrink-0 cursor-pointer rounded p-1.5 text-ink-muted transition-colors hover:text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </CardBody>
      </Card>
    </div>
  );
}
