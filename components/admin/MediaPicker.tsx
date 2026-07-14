"use client";

import { useEffect, useRef, useState } from "react";
import { Film, Search, UploadCloud } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";

export interface PickedMedia {
  filePath: string;
  title: string;
}

interface VideoItem {
  key: string;
  title: string;
  size: number;
  lastModified: string;
}

async function fetchMedia(
  search: string
): Promise<{ items: VideoItem[]; error: string | null }> {
  try {
    const res = await fetch(
      `/api/admin/media?search=${encodeURIComponent(search)}`
    );
    const data = await res.json();
    if (!res.ok) {
      return { items: [], error: data.error ?? "Failed to load media library" };
    }
    return { items: data.items ?? [], error: null };
  } catch {
    return { items: [], error: "Failed to reach the server" };
  }
}

function formatSize(bytes: number): string {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

function BrowseTab({ onPick }: { onPick: (media: PickedMedia) => void }) {
  const [items, setItems] = useState<VideoItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchMedia("").then(({ items, error }) => {
      if (cancelled) return;
      setItems(items);
      setLoadError(error);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { items, error } = await fetchMedia(search);
    setItems(items);
    setLoadError(error);
    setLoading(false);
  }

  return (
    <div>
      <form className="mb-4 flex gap-2" onSubmit={handleSearch}>
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search videos…"
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="ghost">
          Search
        </Button>
      </form>

      {loading ? (
        <p className="py-10 text-center text-[13px] text-ink-muted">
          Loading media library…
        </p>
      ) : loadError ? (
        <p className="rounded-[9px] bg-[#fbe7e6] px-4 py-3 text-[12.5px] font-medium text-[#b0413e]">
          {loadError}
        </p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-[13px] text-ink-muted">
          No videos found in the media library.
        </p>
      ) : (
        <ul className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
          {items.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                onClick={() =>
                  onPick({ filePath: item.key, title: item.title })
                }
                className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] border border-sand bg-white px-3.5 py-3 text-left transition-colors hover:border-plum/60 hover:bg-plum-soft/30"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-navy-soft text-navy">
                  <Film size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-navy">
                    {item.title}
                  </span>
                  <span className="text-[11.5px] text-ink-muted">
                    {[formatSize(item.size), formatDate(item.lastModified)]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function MediaPicker({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (media: PickedMedia) => void;
}) {
  const [tab, setTab] = useState<"browse" | "upload">("browse");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  function pickAndClose(media: PickedMedia) {
    onPick(media);
    onClose();
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      toast("Only video files can be uploaded", "error");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setUploading(true);
    try {
      // 1. Ask the backend for a presigned PUT URL scoped to this file.
      const signRes = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
        }),
      });
      const signData = await signRes.json();
      if (!signRes.ok) {
        toast(signData.error ?? "Could not start upload", "error");
        return;
      }

      // 2. Upload the bytes straight to S3.
      const putRes = await fetch(signData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!putRes.ok) {
        toast("Upload to storage failed", "error");
        return;
      }

      toast("Video uploaded");
      pickAndClose({ filePath: signData.filePath, title: file.name });
    } catch {
      toast("Upload failed", "error");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <Modal open={open} onClose={onClose} wide>
      <h2 className="mb-1 text-xl font-bold text-navy">Lesson Video</h2>
      <p className="mb-4 text-[13px] text-ink-muted">
        Videos are stored securely in cloud storage and streamed to students via
        expiring links.
      </p>

      <Tabs
        tabs={[
          { value: "browse" as const, label: "Browse Library" },
          { value: "upload" as const, label: "Upload New" },
        ]}
        active={tab}
        onChange={setTab}
        className="mb-5"
      />

      {tab === "upload" ? (
        <div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-[14px] border-2 border-dashed border-sand bg-cream/50 px-6 py-12 text-center transition-colors hover:border-plum/60 disabled:opacity-60"
          >
            <UploadCloud size={32} className="text-plum" />
            <span className="text-[14px] font-semibold text-navy">
              {uploading ? "Uploading…" : "Click to choose a video file"}
            </span>
            <span className="text-[12px] text-ink-muted">
              MP4 recommended · uploads directly to secure cloud storage
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={handleUpload}
          />
        </div>
      ) : (
        open && <BrowseTab onPick={pickAndClose} />
      )}
    </Modal>
  );
}
