"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Film,
  Plus,
  Save,
  Timer,
  Trash2,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Badge";
import { Input, Select, Textarea, Field } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/Toast";
import {
  MediaPicker,
  detectStoredDuration,
  type PickedMedia,
} from "./MediaPicker";
import { CourseTagsField } from "./CourseTagsField";
import { CourseFeaturedImageField } from "./CourseFeaturedImageField";
import type { AdminCourse } from "@/lib/serializers";
import { THUMB_GRADIENTS, formatTime } from "@/lib/utils";

interface LessonDraft {
  id?: string;
  title: string;
  filePath?: string;
  durationSec: number;
  isFreePreview: boolean;
  description?: string;
}

interface ModuleDraft {
  id?: string;
  title: string;
  lessons: LessonDraft[];
}

function toDrafts(course: AdminCourse): ModuleDraft[] {
  return course.modules.map((m) => ({
    id: m.id,
    title: m.title,
    lessons: m.lessons.map((l) => ({
      id: l.id,
      title: l.title,
      filePath: l.filePath,
      durationSec: l.durationSec,
      isFreePreview: l.isFreePreview,
      description: l.description,
    })),
  }));
}

interface TeacherRow {
  teacherId: string;
  topic: string;
}

export function CourseBuilder({
  course,
  teacherOptions = [],
}: {
  course: AdminCourse;
  teacherOptions?: { id: string; name: string }[];
}) {
  const [meta, setMeta] = useState({
    title: course.title,
    subtitle: course.subtitle ?? "",
    description: course.description,
    category: course.category,
    level: course.level ?? "",
    durationLabel: course.durationLabel,
    priceUSD: String(course.priceUSD),
    compareAtPriceUSD: course.compareAtPriceUSD
      ? String(course.compareAtPriceUSD)
      : "",
    thumbnail: course.thumbnail,
    instructorName: course.instructor.name,
    instructorTitle: course.instructor.title ?? "",
    features: course.features.join("\n"),
    tags: course.tags ?? [],
    isPublished: course.isPublished,
  });
  const [modules, setModules] = useState<ModuleDraft[]>(toDrafts(course));
  const [teachers, setTeachers] = useState<TeacherRow[]>(
    course.teachers.map((t) => ({ teacherId: t.teacherId, topic: t.topic }))
  );
  const [saving, setSaving] = useState(false);
  const [picker, setPicker] = useState<{ mi: number; li: number } | null>(null);
  // Progress of the "Detect durations" sweep: null when idle.
  const [detecting, setDetecting] = useState<{ done: number; total: number } | null>(
    null
  );
  const router = useRouter();
  const { toast } = useToast();

  function setField<K extends keyof typeof meta>(key: K, value: (typeof meta)[K]) {
    setMeta((m) => ({ ...m, [key]: value }));
  }

  function updateModule(mi: number, patch: Partial<ModuleDraft>) {
    setModules((mods) =>
      mods.map((m, i) => (i === mi ? { ...m, ...patch } : m))
    );
  }

  function updateLesson(mi: number, li: number, patch: Partial<LessonDraft>) {
    setModules((mods) =>
      mods.map((m, i) =>
        i === mi
          ? {
              ...m,
              lessons: m.lessons.map((l, j) =>
                j === li ? { ...l, ...patch } : l
              ),
            }
          : m
      )
    );
  }

  /**
   * Read the real runtime of every lesson that has a video and fill it in.
   * Runs one file at a time so a long course doesn't open dozens of video
   * connections at once, and only touches local draft state — nothing is
   * persisted until the admin hits Save, so a bad sweep can be abandoned by
   * navigating away.
   */
  async function handleDetectDurations() {
    const targets = modules.flatMap((m, mi) =>
      m.lessons.flatMap((l, li) =>
        l.filePath ? [{ mi, li, filePath: l.filePath }] : []
      )
    );
    if (targets.length === 0) {
      toast("No lessons have a video attached yet", "error");
      return;
    }

    setDetecting({ done: 0, total: targets.length });
    let filled = 0;
    for (const [i, target] of targets.entries()) {
      const seconds = await detectStoredDuration(target.filePath);
      if (seconds != null) {
        filled += 1;
        updateLesson(target.mi, target.li, { durationSec: seconds });
      }
      setDetecting({ done: i + 1, total: targets.length });
    }
    setDetecting(null);

    const failed = targets.length - filled;
    toast(
      failed === 0
        ? `Filled ${filled} of ${targets.length} lessons — review, then Save`
        : `Filled ${filled} of ${targets.length} — ${failed} could not be read`,
      failed === 0 ? "success" : "error"
    );
  }

  function move<T>(arr: T[], from: number, to: number): T[] {
    if (to < 0 || to >= arr.length) return arr;
    const next = arr.slice();
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: meta.title,
          subtitle: meta.subtitle || null,
          description: meta.description,
          category: meta.category,
          level: meta.level || null,
          durationLabel: meta.durationLabel,
          priceUSD: Number(meta.priceUSD) || 0,
          compareAtPriceUSD: meta.compareAtPriceUSD
            ? Number(meta.compareAtPriceUSD)
            : null,
          thumbnail: meta.thumbnail,
          instructor: {
            name: meta.instructorName,
            title: meta.instructorTitle || null,
          },
          features: meta.features
            .split("\n")
            .map((f) => f.trim())
            .filter(Boolean),
          tags: meta.tags,
          teachers: teachers
            .filter((t) => t.teacherId)
            .map((t) => ({ teacherId: t.teacherId, topic: t.topic.trim() })),
          isPublished: meta.isPublished,
          modules: modules.map((m) => ({
            id: m.id,
            title: m.title,
            lessons: m.lessons.map((l) => ({
              id: l.id,
              title: l.title,
              filePath: l.filePath ?? null,
              durationSec: l.durationSec,
              isFreePreview: l.isFreePreview,
              description: l.description ?? null,
            })),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Failed to save course", "error");
        return;
      }
      toast("Course saved");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (
      !window.confirm(
        `Delete "${course.title}"? Students who purchased it will lose access. This cannot be undone.`
      )
    )
      return;
    const res = await fetch(`/api/admin/courses/${course.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast("Course deleted");
      router.push("/admin/courses");
    } else {
      const data = await res.json().catch(() => null);
      toast(data?.error ?? "Failed to delete", "error");
    }
  }

  return (
    <div className="mx-auto max-w-[980px]">
      {/* Header row */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/courses"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted hover:text-navy"
        >
          <ArrowLeft size={15} /> All Courses
        </Link>
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-2 text-[13px] font-medium text-ink-soft">
            <Toggle
              on={meta.isPublished}
              onChange={(on) => setField("isPublished", on)}
              label="Published"
            />
            {meta.isPublished ? "Published" : "Draft"}
          </span>
          <Button onClick={handleSave} disabled={saving}>
            <Save size={15} /> {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Course details */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Course Details</CardTitle>
        </CardHeader>
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2">
            <Input
              value={meta.title}
              onChange={(e) => setField("title", e.target.value)}
            />
          </Field>
          <Field label="Subtitle" className="sm:col-span-2">
            <Input
              value={meta.subtitle}
              onChange={(e) => setField("subtitle", e.target.value)}
              placeholder="Short tagline shown on cards"
            />
          </Field>
          <Field label="Category">
            <Select
              value={meta.category}
              onChange={(e) => setField("category", e.target.value)}
            >
              <option value="yttc">YTTC</option>
              <option value="meditation">Meditation</option>
              <option value="ayurveda">Ayurveda</option>
            </Select>
          </Field>
          <Field label="Level label">
            <Input
              value={meta.level}
              onChange={(e) => setField("level", e.target.value)}
              placeholder="e.g. 200-Hr"
            />
          </Field>
          <Field label="Duration label">
            <Input
              value={meta.durationLabel}
              onChange={(e) => setField("durationLabel", e.target.value)}
              placeholder="e.g. 8 Weeks · Recorded"
            />
          </Field>
          <Field label="Fallback color / style">
            <Select
              value={meta.thumbnail}
              onChange={(e) => setField("thumbnail", e.target.value)}
            >
              {Object.keys(THUMB_GRADIENTS).map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Featured image" className="sm:col-span-2">
            <CourseFeaturedImageField
              courseId={course.id}
              initialSrc={course.featuredImageSrc}
            />
          </Field>
          <Field label="Price (USD)">
            <Input
              type="number"
              min={0}
              value={meta.priceUSD}
              onChange={(e) => setField("priceUSD", e.target.value)}
            />
          </Field>
          <Field label="Compare-at price (USD, optional)">
            <Input
              type="number"
              min={0}
              value={meta.compareAtPriceUSD}
              onChange={(e) => setField("compareAtPriceUSD", e.target.value)}
            />
          </Field>
          <Field label="Instructor name">
            <Input
              value={meta.instructorName}
              onChange={(e) => setField("instructorName", e.target.value)}
            />
          </Field>
          <Field label="Instructor title">
            <Input
              value={meta.instructorTitle}
              onChange={(e) => setField("instructorTitle", e.target.value)}
            />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <Textarea
              value={meta.description}
              onChange={(e) => setField("description", e.target.value)}
              rows={4}
            />
          </Field>
          <Field
            label="Feature bullets (one per line)"
            className="sm:col-span-2"
          >
            <Textarea
              value={meta.features}
              onChange={(e) => setField("features", e.target.value)}
              rows={4}
              placeholder={"Yoga Alliance recognized\nLifetime access"}
            />
          </Field>
          <Field
            label="Tags (badges shown on course cards)"
            className="sm:col-span-2"
          >
            <CourseTagsField
              value={meta.tags}
              onChange={(t) => setField("tags", t)}
            />
          </Field>
        </CardBody>
      </Card>

      {/* Course teachers (optional) */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Course Teachers (optional)</CardTitle>
        </CardHeader>
        <CardBody className="space-y-3">
          {teacherOptions.length === 0 ? (
            <p className="text-[13px] text-ink-muted">
              No teachers yet. Add teachers in{" "}
              <Link href="/admin/teachers" className="font-semibold text-plum-dark hover:underline">
                Teachers
              </Link>{" "}
              to attach them here.
            </p>
          ) : (
            <>
              {teachers.length === 0 && (
                <p className="text-[13px] text-ink-muted">
                  Attach teachers and the topic each one teaches — shown on the
                  public course page.
                </p>
              )}
              {teachers.map((row, ti) => (
                <div key={ti} className="flex flex-wrap items-center gap-2">
                  <Select
                    value={row.teacherId}
                    onChange={(e) =>
                      setTeachers((rows) =>
                        rows.map((r, i) =>
                          i === ti ? { ...r, teacherId: e.target.value } : r
                        )
                      )
                    }
                    className="min-w-[180px] flex-1"
                  >
                    <option value="">Select a teacher…</option>
                    {teacherOptions.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </Select>
                  <Input
                    value={row.topic}
                    onChange={(e) =>
                      setTeachers((rows) =>
                        rows.map((r, i) =>
                          i === ti ? { ...r, topic: e.target.value } : r
                        )
                      )
                    }
                    placeholder="Topic they teach (e.g. Pranayama)"
                    className="min-w-[180px] flex-[2]"
                  />
                  <button
                    type="button"
                    aria-label="Remove teacher"
                    onClick={() =>
                      setTeachers((rows) => rows.filter((_, i) => i !== ti))
                    }
                    className="cursor-pointer rounded p-1 text-ink-muted hover:text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <Button
                variant="ghost"
                onClick={() =>
                  setTeachers((rows) => [...rows, { teacherId: "", topic: "" }])
                }
              >
                <Plus size={15} /> Add Teacher
              </Button>
            </>
          )}
        </CardBody>
      </Card>

      {/* Curriculum */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[16px] font-bold text-navy">Curriculum</h2>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={handleDetectDurations}
            disabled={detecting !== null}
            title="Read each lesson video's real runtime and fill in the durations"
          >
            <Timer size={15} />
            {detecting
              ? `Reading ${detecting.done}/${detecting.total}…`
              : "Detect durations"}
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              setModules((m) => [
                ...m,
                { title: `Module ${m.length + 1}`, lessons: [] },
              ])
            }
          >
            <Plus size={15} /> Add Module
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {modules.map((mod, mi) => (
          <Card key={mod.id ?? `new-${mi}`}>
            <div className="flex items-center gap-2 rounded-t-[14px] border-b border-sand bg-navy-soft/60 px-4 py-3">
              <Input
                value={mod.title}
                onChange={(e) => updateModule(mi, { title: e.target.value })}
                className="max-w-sm border-transparent bg-transparent px-2 py-1 text-[14px] font-bold text-navy focus:bg-white"
              />
              <span className="ml-auto text-[11.5px] text-ink-muted">
                {mod.lessons.length} lesson{mod.lessons.length === 1 ? "" : "s"}
              </span>
              <button
                type="button"
                aria-label="Move module up"
                onClick={() => setModules((m) => move(m, mi, mi - 1))}
                className="cursor-pointer rounded p-1 text-ink-muted hover:text-navy"
              >
                <ChevronUp size={16} />
              </button>
              <button
                type="button"
                aria-label="Move module down"
                onClick={() => setModules((m) => move(m, mi, mi + 1))}
                className="cursor-pointer rounded p-1 text-ink-muted hover:text-navy"
              >
                <ChevronDown size={16} />
              </button>
              <button
                type="button"
                aria-label="Delete module"
                onClick={() => {
                  if (
                    mod.lessons.length === 0 ||
                    window.confirm(`Delete module "${mod.title}" and its lessons?`)
                  ) {
                    setModules((m) => m.filter((_, i) => i !== mi));
                  }
                }}
                className="cursor-pointer rounded p-1 text-ink-muted hover:text-red-600"
              >
                <Trash2 size={15} />
              </button>
            </div>

            <CardBody className="space-y-2 pt-4">
              {mod.lessons.map((lesson, li) => (
                <div
                  key={lesson.id ?? `new-${li}`}
                  className="flex flex-wrap items-center gap-2 rounded-[10px] border border-sand bg-white px-3 py-2.5"
                >
                  <Input
                    value={lesson.title}
                    onChange={(e) =>
                      updateLesson(mi, li, { title: e.target.value })
                    }
                    className="min-w-[160px] flex-1 border-transparent bg-transparent px-2 py-1 text-[13.5px] font-medium focus:bg-cream/60"
                  />
                  <label className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink-muted">
                    <input
                      type="checkbox"
                      checked={lesson.isFreePreview}
                      onChange={(e) =>
                        updateLesson(mi, li, {
                          isFreePreview: e.target.checked,
                        })
                      }
                      className="size-3.5 accent-plum"
                    />
                    Free preview
                  </label>
                  <span className="flex items-center gap-1.5">
                    <Input
                      type="number"
                      min={0}
                      value={
                        lesson.durationSec
                          ? String(Math.round(lesson.durationSec / 60))
                          : ""
                      }
                      onChange={(e) =>
                        updateLesson(mi, li, {
                          durationSec: (Number(e.target.value) || 0) * 60,
                        })
                      }
                      placeholder="min"
                      title="Duration in minutes. Filled in automatically when a video is attached — type here to override."
                      className="w-[70px] px-2 py-1 text-center text-[12px]"
                    />
                    {/* Exact detected runtime — the box above rounds to whole
                        minutes, so show what is actually stored. */}
                    {lesson.durationSec > 0 && (
                      <span
                        title="Exact runtime stored for this lesson"
                        className="text-[11px] tabular-nums text-ink-muted"
                      >
                        {formatTime(lesson.durationSec)}
                      </span>
                    )}
                  </span>
                  {lesson.filePath ? (
                    <Pill tone="green">Video Ready</Pill>
                  ) : (
                    <Pill tone="red">Missing Video</Pill>
                  )}
                  <Button
                    size="sm"
                    variant={lesson.filePath ? "ghost" : "primary"}
                    onClick={() => setPicker({ mi, li })}
                  >
                    {lesson.filePath ? (
                      <>
                        <Film size={13} /> Change
                      </>
                    ) : (
                      <>
                        <Video size={13} /> Add Video
                      </>
                    )}
                  </Button>
                  <button
                    type="button"
                    aria-label="Move lesson up"
                    onClick={() =>
                      updateModule(mi, { lessons: move(mod.lessons, li, li - 1) })
                    }
                    className="cursor-pointer rounded p-1 text-ink-muted hover:text-navy"
                  >
                    <ChevronUp size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move lesson down"
                    onClick={() =>
                      updateModule(mi, { lessons: move(mod.lessons, li, li + 1) })
                    }
                    className="cursor-pointer rounded p-1 text-ink-muted hover:text-navy"
                  >
                    <ChevronDown size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete lesson"
                    onClick={() =>
                      updateModule(mi, {
                        lessons: mod.lessons.filter((_, j) => j !== li),
                      })
                    }
                    className="cursor-pointer rounded p-1 text-ink-muted hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  updateModule(mi, {
                    lessons: [
                      ...mod.lessons,
                      {
                        title: `Lesson ${mod.lessons.length + 1}`,
                        durationSec: 0,
                        isFreePreview: false,
                      },
                    ],
                  })
                }
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-dashed border-sand py-2.5 text-[12.5px] font-semibold text-ink-muted transition-colors hover:border-plum/60 hover:text-plum-dark"
              >
                <Plus size={14} /> Add Lesson
              </button>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Danger zone */}
      <div className="mt-8 flex justify-end">
        <Button variant="danger" onClick={handleDelete}>
          <Trash2 size={15} /> Delete Course
        </Button>
      </div>

      <MediaPicker
        open={picker !== null}
        onClose={() => setPicker(null)}
        onPick={(media: PickedMedia) => {
          if (picker) {
            updateLesson(picker.mi, picker.li, {
              filePath: media.filePath,
              // Only overwrite when the browser could actually read it, so a
              // failed detection never wipes a duration typed by hand.
              ...(media.durationSec != null && {
                durationSec: media.durationSec,
              }),
            });
          }
        }}
      />
    </div>
  );
}
