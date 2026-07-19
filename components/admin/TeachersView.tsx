"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Camera, Save } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { Input, Textarea, Field } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toggle } from "@/components/ui/Toggle";
import { Pill } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { ALLOWED_IMAGE_TYPES, MAX_AVATAR_BYTES } from "@/lib/avatar";
import type { AdminTeacher } from "@/lib/serializers";

export function TeachersView({ teachers }: { teachers: AdminTeacher[] }) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<AdminTeacher | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  async function handleDelete(t: AdminTeacher) {
    if (
      !window.confirm(
        `Delete "${t.name}"? They will be removed from any courses they're attached to. This cannot be undone.`
      )
    )
      return;
    const res = await fetch(`/api/admin/teachers/${t.id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Teacher deleted");
      router.refresh();
    } else {
      const data = await res.json().catch(() => null);
      toast(data?.error ?? "Failed to delete", "error");
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13.5px] text-ink-muted">
          {teachers.length} teacher{teachers.length === 1 ? "" : "s"} · manage
          the directory shown on course pages
        </p>
        <Button onClick={() => setCreating(true)}>
          <Plus size={16} /> Add Teacher
        </Button>
      </div>

      {teachers.length === 0 ? (
        <EmptyState
          title="No teachers yet"
          description="Add your first teacher to feature them on course pages."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {teachers.map((t) => (
            <Card key={t.id}>
              <CardBody className="flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <Avatar name={t.name} src={t.imageSrc} size="xl" tone="plum" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-serif text-[17px] font-semibold text-navy">
                      {t.name}
                    </p>
                    {t.title && (
                      <p className="truncate text-[12.5px] text-ink-muted">
                        {t.title}
                      </p>
                    )}
                    <div className="mt-1.5">
                      {t.isActive ? (
                        <Pill tone="green">Active</Pill>
                      ) : (
                        <Pill tone="gray">Hidden</Pill>
                      )}
                    </div>
                  </div>
                </div>
                {t.specialization && (
                  <p className="text-[12.5px] text-ink-soft">
                    <span className="font-semibold">Specialization:</span>{" "}
                    {t.specialization}
                  </p>
                )}
                {typeof t.experienceYears === "number" && (
                  <p className="text-[12.5px] text-ink-soft">
                    <span className="font-semibold">Experience:</span>{" "}
                    {t.experienceYears} yr{t.experienceYears === 1 ? "" : "s"}
                  </p>
                )}
                <div className="mt-auto flex gap-2 border-t border-sand pt-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditing(t)}
                  >
                    <Pencil size={14} /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(t)}
                    className="text-red-600 hover:border-red-300"
                  >
                    <Trash2 size={14} /> Delete
                  </Button>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {creating && (
        <TeacherFormModal
          key="new"
          teacher={null}
          onClose={() => setCreating(false)}
        />
      )}
      {editing && (
        <TeacherFormModal
          key={editing.id}
          teacher={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function TeacherFormModal({
  teacher,
  onClose,
}: {
  teacher: AdminTeacher | null;
  onClose: () => void;
}) {
  const isEdit = Boolean(teacher);
  const [name, setName] = useState(teacher?.name ?? "");
  const [title, setTitle] = useState(teacher?.title ?? "");
  const [bio, setBio] = useState(teacher?.bio ?? "");
  const [specialization, setSpecialization] = useState(
    teacher?.specialization ?? ""
  );
  const [experienceYears, setExperienceYears] = useState(
    typeof teacher?.experienceYears === "number"
      ? String(teacher.experienceYears)
      : ""
  );
  const [isActive, setIsActive] = useState(teacher?.isActive ?? true);

  const [file, setFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string | undefined>(teacher?.imageSrc);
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
    setImageSrc(url);
  }

  function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    e.target.value = "";
    if (!selected) return;
    if (!ALLOWED_IMAGE_TYPES[selected.type]) {
      toast("Please choose a JPEG, PNG or WebP image", "error");
      return;
    }
    if (selected.size > MAX_AVATAR_BYTES) {
      toast("Image must be 4 MB or smaller", "error");
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  async function removePhoto() {
    // New (unsaved) selection — just clear it locally.
    if (file || !isEdit) {
      setFile(null);
      setPreview(undefined);
      return;
    }
    // Existing saved photo — delete on the server.
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/teachers/${teacher!.id}/image`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast(data.error ?? "Could not remove photo", "error");
        return;
      }
      setPreview(undefined);
      toast("Photo removed");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function uploadImage(teacherId: string): Promise<boolean> {
    if (!file) return true;
    const body = new FormData();
    body.append("file", file);
    const res = await fetch(`/api/admin/teachers/${teacherId}/image`, {
      method: "POST",
      body,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast(data.error ?? "Image upload failed", "error");
      return false;
    }
    return true;
  }

  async function handleSave() {
    if (name.trim().length < 2) {
      toast("Name must be at least 2 characters", "error");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        name: name.trim(),
        title: title.trim(),
        bio: bio.trim(),
        specialization: specialization.trim(),
        experienceYears: experienceYears ? Number(experienceYears) : null,
        isActive,
      };

      let teacherId = teacher?.id;
      if (isEdit) {
        const res = await fetch(`/api/admin/teachers/${teacherId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.error ?? "Failed to save teacher", "error");
          return;
        }
      } else {
        const res = await fetch("/api/admin/teachers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.error ?? "Failed to create teacher", "error");
          return;
        }
        teacherId = data.teacher.id;
      }

      if (teacherId && !(await uploadImage(teacherId))) return;

      toast(isEdit ? "Teacher saved" : "Teacher added");
      router.refresh();
      onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open onClose={onClose} wide>
      <h2 className="mb-5 text-xl font-bold text-navy">
        {isEdit ? "Edit Teacher" : "Add Teacher"}
      </h2>

      <div className="mb-5 flex items-center gap-5">
        <Avatar name={name || "?"} src={imageSrc} size="xl" tone="plum" />
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={15} /> {imageSrc ? "Change photo" : "Upload photo"}
            </Button>
            {imageSrc && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={busy}
                onClick={removePhoto}
                className="text-red-600 hover:border-red-300"
              >
                <Trash2 size={15} /> Remove
              </Button>
            )}
          </div>
          <p className="text-[12px] text-ink-muted">JPEG, PNG or WebP · up to 4 MB</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={onSelectFile}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" className="sm:col-span-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Yogi Pramod Sahoo"
          />
        </Field>
        <Field label="Title / Designation">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Senior Hatha Yoga Teacher"
          />
        </Field>
        <Field label="Years of experience">
          <Input
            type="number"
            min={0}
            value={experienceYears}
            onChange={(e) => setExperienceYears(e.target.value)}
            placeholder="e.g. 12"
          />
        </Field>
        <Field label="Specialization" className="sm:col-span-2">
          <Input
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            placeholder="e.g. Hatha, Ashtanga, Pranayama"
          />
        </Field>
        <Field label="Bio / About" className="sm:col-span-2">
          <Textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
            placeholder="A short introduction shown on course pages."
          />
        </Field>
      </div>

      <div className="mt-4 flex items-center gap-2.5">
        <Toggle on={isActive} onChange={setIsActive} label="Active" />
        <span className="text-[13px] font-medium text-ink-soft">
          {isActive ? "Active (selectable on courses)" : "Hidden"}
        </span>
      </div>

      <div className="mt-6 flex justify-end gap-2.5">
        <Button variant="ghost" onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={busy}>
          <Save size={15} /> {busy ? "Saving…" : "Save Teacher"}
        </Button>
      </div>
    </Modal>
  );
}
