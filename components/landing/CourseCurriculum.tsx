"use client";

import { useState } from "react";
import { Lock, PlayCircle } from "lucide-react";
import type { PublicModule } from "@/lib/serializers";
import { formatDuration } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";

/**
 * Course curriculum accordion. Free-preview lessons that have a video are
 * clickable and open a popup player (`/api/video/[lessonId]` streams published
 * previews to anyone). All other lessons render as static rows.
 */
export function CourseCurriculum({ modules }: { modules: PublicModule[] }) {
  const [preview, setPreview] = useState<{ id: string; title: string } | null>(
    null
  );

  return (
    <>
      <div className="space-y-3">
        {modules.map((mod, mi) => (
          <details
            key={mod.id}
            open={mi === 0}
            className="group rounded-[14px] border border-sand bg-white shadow-card"
          >
            <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-4 text-[14.5px] font-semibold text-navy [&::-webkit-details-marker]:hidden">
              <span>
                {mi + 1}. {mod.title}
              </span>
              <span className="text-[12px] font-medium text-ink-muted">
                {mod.lessons.length} lessons
              </span>
            </summary>
            <ul className="border-t border-sand px-5 py-3">
              {mod.lessons.map((lesson) => {
                const playable = lesson.isFreePreview && lesson.hasVideo;

                const rowInner = (
                  <>
                    {lesson.isFreePreview ? (
                      <PlayCircle size={16} className="shrink-0 text-plum" />
                    ) : (
                      <Lock size={14} className="shrink-0 text-ink-muted/60" />
                    )}
                    <span className="flex-1 text-left">{lesson.title}</span>
                    {lesson.isFreePreview && (
                      <span className="rounded-[20px] bg-plum-soft px-2 py-0.5 text-[10px] font-bold uppercase text-plum-dark">
                        Free Preview
                      </span>
                    )}
                    {lesson.durationSec > 0 && (
                      <span className="text-[11.5px] text-ink-muted">
                        {formatDuration(lesson.durationSec)}
                      </span>
                    )}
                  </>
                );

                if (playable) {
                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setPreview({ id: lesson.id, title: lesson.title })
                        }
                        className="flex w-full cursor-pointer items-center gap-3 rounded-[8px] py-2 text-[13.5px] text-ink-soft transition-colors hover:bg-plum-soft/50"
                      >
                        {rowInner}
                      </button>
                    </li>
                  );
                }

                return (
                  <li
                    key={lesson.id}
                    className="flex items-center gap-3 py-2 text-[13.5px] text-ink-soft"
                  >
                    {rowInner}
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </div>

      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        className="max-w-3xl overflow-hidden bg-black p-0"
      >
        {preview && (
          <>
            <video
              key={preview.id}
              src={`/api/video/${preview.id}`}
              controls
              autoPlay
              playsInline
              controlsList="nodownload"
              className="aspect-video w-full bg-black"
            />
            <p className="bg-black px-4 py-3 text-[13px] font-medium text-white/90">
              {preview.title}
            </p>
          </>
        )}
      </Modal>
    </>
  );
}
