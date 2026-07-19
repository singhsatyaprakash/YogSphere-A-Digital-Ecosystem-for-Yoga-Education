"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge, CATEGORY_TONE } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Field } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { formatUSD, thumbGradient } from "@/lib/utils";
import type { AdminCourse } from "@/lib/serializers";
import { CourseTagsField } from "./CourseTagsField";

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminCoursesView({
  courses,
  enrollCounts,
}: {
  courses: AdminCourse[];
  enrollCounts: Record<string, number>;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState("yttc");
  const [priceUSD, setPriceUSD] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: slug || slugify(title),
          category,
          priceUSD: Number(priceUSD) || 0,
          tags,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Failed to create course", "error");
        return;
      }
      toast("Course created");
      router.push(`/admin/courses/${data.course.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13.5px] text-ink-muted">
          {courses.length} course{courses.length === 1 ? "" : "s"} · manage
          curriculum, videos and pricing
        </p>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus size={16} /> Create New Course
        </Button>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={28} />}
          title="No courses yet"
          description="Create your first course to start building the curriculum."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus size={16} /> Create New Course
            </Button>
          }
        />
      ) : (
        <div className="grid gap-[22px] sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => {
            const lessonsWithVideo = course.modules.reduce(
              (n, m) => n + m.lessons.filter((l) => l.hasVideo).length,
              0
            );
            return (
              <Card key={course.id} className="flex flex-col overflow-hidden">
                <div
                  className="flex h-16 items-center justify-center"
                  style={{ background: thumbGradient(course.thumbnail) }}
                >
                  <span className="font-bold tracking-wide text-white/95">
                    {course.level ?? course.category.toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge tone={CATEGORY_TONE[course.category] ?? "gray"}>
                      {course.category}
                    </Badge>
                    <Badge tone={course.isPublished ? "green" : "gray"}>
                      {course.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </div>
                  <h3 className="mb-3 text-[15.5px] font-bold text-navy">
                    {course.title}
                  </h3>
                  <div className="mb-4 grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: "Price", value: formatUSD(course.priceUSD) },
                      {
                        label: "Lessons",
                        value: `${lessonsWithVideo}/${course.totalLessons}`,
                      },
                      {
                        label: "Students",
                        value: String(enrollCounts[course.id] ?? 0),
                      },
                    ].map((s) => (
                      <div
                        key={s.label}
                        className="rounded-[9px] bg-cream px-1 py-2"
                      >
                        <p className="text-[13px] font-bold text-navy">
                          {s.value}
                        </p>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
                          {s.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="mt-auto"
                  >
                    <Button variant="navy" className="w-full">
                      Manage Course
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setTags([]);
        }}
      >
        <h2 className="mb-1 text-xl font-bold text-navy">Create New Course</h2>
        <p className="mb-5 text-[13px] text-ink-muted">
          You can edit everything else in the course builder afterwards.
        </p>
        <form onSubmit={handleCreate} className="space-y-4">
          <Field label="Course Title" htmlFor="cc-title">
            <Input
              id="cc-title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g. 200-Hour Yoga Teacher Training"
              required
              minLength={3}
            />
          </Field>
          <Field label="URL Slug" htmlFor="cc-slug">
            <Input
              id="cc-slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="200-hour-yttc"
              required
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Category" htmlFor="cc-cat">
              <Select
                id="cc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="yttc">YTTC</option>
                <option value="meditation">Meditation</option>
                <option value="ayurveda">Ayurveda</option>
              </Select>
            </Field>
            <Field label="Price (USD)" htmlFor="cc-price">
              <Input
                id="cc-price"
                type="number"
                min={0}
                value={priceUSD}
                onChange={(e) => setPriceUSD(e.target.value)}
                placeholder="499"
                required
              />
            </Field>
          </div>
          <Field label="Tags (badges shown on course cards)">
            <CourseTagsField value={tags} onChange={setTags} />
          </Field>
          <Button type="submit" disabled={busy} className="w-full" size="lg">
            {busy ? "Creating…" : "Create Course"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
