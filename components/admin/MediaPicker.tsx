"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  File as FileIcon,
  Film,
  Folder,
  Search,
  UploadCloud,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";
import { readFileDuration, readVideoDuration } from "@/lib/video-duration";

export interface PickedMedia {
  filePath: string;
  title: string;
  /** Detected runtime in seconds; omitted when the browser couldn't read it. */
  durationSec?: number;
}

/**
 * Runtime of an already-uploaded object, read through a short-lived signed URL.
 * Returns undefined on any failure — attaching a video must never be blocked by
 * a metadata read.
 */
export async function detectStoredDuration(
  key: string
): Promise<number | undefined> {
  try {
    const res = await fetch(
      `/api/admin/media/preview-url?key=${encodeURIComponent(key)}`
    );
    if (!res.ok) return undefined;
    const { url } = await res.json();
    const seconds = await readVideoDuration(url);
    return seconds ?? undefined;
  } catch {
    return undefined;
  }
}

interface FolderItem {
  prefix: string;
  name: string;
}

interface FileItem {
  key: string;
  title: string;
  size: number;
  lastModified: string;
}

interface Listing {
  prefix: string;
  parentPrefix: string | null;
  folders: FolderItem[];
  files: FileItem[];
  nextToken?: string;
}

/** Only these can be picked as a lesson video; other files show but are disabled. */
function isVideoFile(name: string): boolean {
  return /\.(mp4|mov|webm|m4v|ogg|ogv|mkv|avi)$/i.test(name);
}

async function fetchListing(
  prefix: string,
  token?: string
): Promise<{ data: Listing | null; error: string | null }> {
  try {
    const params = new URLSearchParams({ prefix });
    if (token) params.set("token", token);
    const res = await fetch(`/api/admin/media?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) {
      return { data: null, error: data.error ?? "Failed to load media library" };
    }
    return { data, error: null };
  } catch {
    return { data: null, error: "Failed to reach the server" };
  }
}

function formatSize(bytes: number): string {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

/** Root / videos / <uuid> trail — each crumb jumps to that ancestor folder. */
function Breadcrumb({
  prefix,
  onNavigate,
}: {
  prefix: string;
  onNavigate: (prefix: string) => void;
}) {
  const segments = prefix.split("/").filter(Boolean);
  return (
    <nav className="mb-3 flex items-center gap-1 overflow-x-auto whitespace-nowrap text-[13px]">
      <button
        type="button"
        onClick={() => onNavigate("")}
        className="cursor-pointer rounded-md px-1.5 py-0.5 font-semibold text-navy hover:bg-navy-soft"
      >
        Root
      </button>
      {segments.map((seg, i) => {
        const target = `${segments.slice(0, i + 1).join("/")}/`;
        const isLast = i === segments.length - 1;
        return (
          <Fragment key={target}>
            <ChevronRight size={14} className="shrink-0 text-ink-muted" />
            <button
              type="button"
              onClick={() => onNavigate(target)}
              className={`cursor-pointer rounded-md px-1.5 py-0.5 hover:bg-navy-soft ${
                isLast ? "font-semibold text-navy" : "text-ink-muted"
              }`}
            >
              {seg}
            </button>
          </Fragment>
        );
      })}
    </nav>
  );
}

function BrowseTab({
  prefix,
  onPrefixChange,
  onPick,
}: {
  prefix: string;
  onPrefixChange: (prefix: string) => void;
  onPick: (media: PickedMedia) => void;
}) {
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [nextToken, setNextToken] = useState<string | undefined>(undefined);
  const [filter, setFilter] = useState("");
  // The prefix whose data currently sits in state; a mismatch with `prefix`
  // means a fetch is in flight (derived loading, no setState-in-effect).
  const [loadedPrefix, setLoadedPrefix] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  // Key of the file whose duration is being read, so that row can show it.
  const [reading, setReading] = useState<string | null>(null);
  const loading = loadedPrefix !== prefix;

  /** Read the runtime before handing the pick up, but never block on it. */
  async function pickFile(item: FileItem) {
    if (reading) return;
    setReading(item.key);
    const durationSec = await detectStoredDuration(item.key);
    setReading(null);
    onPick({ filePath: item.key, title: item.title, durationSec });
  }

  useEffect(() => {
    let cancelled = false;
    fetchListing(prefix).then(({ data, error }) => {
      if (cancelled) return;
      setFolders(data?.folders ?? []);
      setFiles(data?.files ?? []);
      setNextToken(data?.nextToken);
      setLoadError(error);
      setLoadedPrefix(prefix);
    });
    return () => {
      cancelled = true;
    };
  }, [prefix]);

  // Navigating clears the current-folder filter; done in the event handler
  // (not the effect) so it stays a user-initiated state update.
  function navigate(target: string) {
    setFilter("");
    onPrefixChange(target);
  }

  async function handleLoadMore() {
    if (!nextToken) return;
    setLoadingMore(true);
    const { data, error } = await fetchListing(prefix, nextToken);
    if (data) {
      setFolders((prev) => {
        const seen = new Set(prev.map((f) => f.prefix));
        return [...prev, ...data.folders.filter((f) => !seen.has(f.prefix))];
      });
      setFiles((prev) => [...prev, ...data.files]);
      setNextToken(data.nextToken);
    }
    if (error) setLoadError(error);
    setLoadingMore(false);
  }

  const term = filter.trim().toLowerCase();
  const shownFolders = term
    ? folders.filter((f) => f.name.toLowerCase().includes(term))
    : folders;
  const shownFiles = term
    ? files.filter((f) => f.title.toLowerCase().includes(term))
    : files;
  const isEmpty = shownFolders.length === 0 && shownFiles.length === 0;

  return (
    <div>
      <Breadcrumb prefix={prefix} onNavigate={navigate} />

      <div className="mb-4">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter this folder…"
            className="pl-9"
          />
        </div>
      </div>

      {loading ? (
        <p className="py-10 text-center text-[13px] text-ink-muted">
          Loading media library…
        </p>
      ) : loadError ? (
        <p className="rounded-[9px] bg-[#fbe7e6] px-4 py-3 text-[12.5px] font-medium text-[#b0413e]">
          {loadError}
        </p>
      ) : isEmpty ? (
        <EmptyState
          icon={<Folder size={26} />}
          title={term ? "Nothing matches your filter" : "This folder is empty"}
          description={
            term
              ? "Try a different search term."
              : "No folders or files here yet."
          }
        />
      ) : (
        <ul className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
          {shownFolders.map((folder) => (
            <li key={folder.prefix}>
              <button
                type="button"
                onClick={() => navigate(folder.prefix)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] border border-sand bg-white px-3.5 py-3 text-left transition-colors hover:border-plum/60 hover:bg-plum-soft/30"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-cream text-plum">
                  <Folder size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-navy">
                    {folder.name}
                  </span>
                  <span className="text-[11.5px] text-ink-muted">Folder</span>
                </span>
                <ChevronRight size={16} className="shrink-0 text-ink-muted" />
              </button>
            </li>
          ))}

          {shownFiles.map((item) => {
            const playable = isVideoFile(item.title);
            const meta = [formatSize(item.size), formatDate(item.lastModified)]
              .filter(Boolean)
              .join(" · ");
            if (!playable) {
              return (
                <li key={item.key}>
                  <div
                    title="Not a video file"
                    className="flex w-full cursor-not-allowed items-center gap-3 rounded-[10px] border border-sand bg-cream/40 px-3.5 py-3 text-left opacity-60"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-navy-soft text-ink-muted">
                      <FileIcon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold text-ink-muted">
                        {item.title}
                      </span>
                      <span className="text-[11.5px] text-ink-muted">
                        {meta}
                      </span>
                    </span>
                  </div>
                </li>
              );
            }
            const busy = reading === item.key;
            return (
              <li key={item.key}>
                <button
                  type="button"
                  onClick={() => pickFile(item)}
                  disabled={Boolean(reading)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] border border-sand bg-white px-3.5 py-3 text-left transition-colors hover:border-plum/60 hover:bg-plum-soft/30 disabled:cursor-default disabled:opacity-60"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-navy-soft text-navy">
                    <Film size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold text-navy">
                      {item.title}
                    </span>
                    <span className="text-[11.5px] text-ink-muted">
                      {busy ? "Reading duration…" : meta}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}

          {nextToken && !term && (
            <li>
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-center"
                onClick={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? "Loading…" : "Load more"}
              </Button>
            </li>
          )}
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
  const [prefix, setPrefix] = useState("");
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
      // 0. Read the runtime off the local file before anything is uploaded —
      //    instant, and no bytes leave the machine to do it.
      const durationSec = (await readFileDuration(file)) ?? undefined;

      // 1. Ask the backend for a presigned PUT URL scoped to this file, landing
      //    in the folder currently open in the Browse tab.
      const signRes = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          prefix,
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
      pickAndClose({
        filePath: signData.filePath,
        title: file.name,
        durationSec,
      });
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
          <p className="mb-3 text-[12.5px] text-ink-muted">
            Uploading to{" "}
            <span className="font-semibold text-navy">
              {prefix ? `/${prefix}` : "bucket root"}
            </span>
            . Switch to Browse Library to change the destination folder.
          </p>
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
        open && (
          <BrowseTab
            prefix={prefix}
            onPrefixChange={setPrefix}
            onPick={pickAndClose}
          />
        )
      )}
    </Modal>
  );
}
