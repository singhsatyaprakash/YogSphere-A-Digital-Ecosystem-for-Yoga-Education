"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageIcon, Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_BYTES } from "@/lib/avatar";

/**
 * Featured-image uploader for the course builder. The course already exists, so
 * the file is uploaded immediately on selection (like the student avatar).
 * Falls back to the "Thumbnail style" preset when no image is set.
 */
export function CourseFeaturedImageField({
  courseId,
  initialSrc,
}: {
  courseId: string;
  initialSrc?: string;
}) {
  const [src, setSrc] = useState<string | undefined>(initialSrc);
  const [busy, setBusy] = useState(false);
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
    setSrc(url);
  }

  async function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES[file.type]) {
      toast("Please choose a JPEG, PNG or WebP image", "error");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast("Image must be 4 MB or smaller", "error");
      return;
    }

    const previousSrc = src;
    setPreview(URL.createObjectURL(file));
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch(`/api/admin/courses/${courseId}/image`, {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Upload failed", "error");
        setPreview(undefined);
        setSrc(previousSrc);
        return;
      }
      setPreview(undefined);
      setSrc(data.featuredImageSrc);
      toast("Featured image updated");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function removeImage() {
    if (!window.confirm("Remove the featured image?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/image`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast(data.error ?? "Could not remove image", "error");
        return;
      }
      setPreview(undefined);
      toast("Featured image removed");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-[10px] border border-sand bg-navy-soft">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt="Course featured image"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-ink-muted">
            <ImageIcon size={22} />
          </span>
        )}
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
          >
            <Camera size={15} />
            {busy ? "Uploading…" : src ? "Change image" : "Upload image"}
          </Button>
          {src && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={removeImage}
              className="text-red-600 hover:border-red-300"
            >
              <Trash2 size={15} /> Remove
            </Button>
          )}
        </div>
        <p className="text-[12px] text-ink-muted">
          Landscape works best (~1200×675) · JPEG, PNG or WebP · up to 4 MB
        </p>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={onSelectFile}
      />
    </div>
  );
}
