"use client";

import { useState } from "react";
import { Award, GraduationCap, Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Avatar } from "@/components/ui/Avatar";
import type { PublicCourseTeacher } from "@/lib/serializers";

/**
 * "Meet Your Teachers" section for the public course page. Each teacher card is
 * clickable and opens a modal with the teacher's full directory profile
 * (bio, specialization, experience) plus the topic they teach on this course.
 */
export function CourseTeachers({
  teachers,
}: {
  teachers: PublicCourseTeacher[];
}) {
  const [selected, setSelected] = useState<PublicCourseTeacher | null>(null);

  return (
    <div className="mb-8">
      <h2 className="mb-4 text-xl font-bold text-navy">Meet Your Teachers</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {teachers.map((t) => (
          <button
            key={t.teacherId}
            type="button"
            onClick={() => setSelected(t)}
            className="flex cursor-pointer items-start gap-3.5 rounded-[14px] border border-sand bg-white p-4 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-plum/40 hover:shadow-card-lg"
          >
            <Avatar name={t.name} src={t.imageSrc} size="xl" tone="plum" />
            <div className="min-w-0">
              <p className="font-serif text-[17px] font-semibold text-navy">
                {t.name}
              </p>
              {t.title && (
                <p className="text-[12.5px] text-ink-muted">{t.title}</p>
              )}
              {t.topic && (
                <p className="mt-1.5 text-[13px] text-ink-soft">
                  <span className="font-semibold text-plum-dark">Teaches:</span>{" "}
                  {t.topic}
                </p>
              )}
              <span className="mt-2 inline-block text-[12px] font-semibold text-plum">
                View profile →
              </span>
            </div>
          </button>
        ))}
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} wide>
        {selected && (
          <div>
            <div className="flex items-start gap-4 pr-6">
              <Avatar
                name={selected.name}
                src={selected.imageSrc}
                size="xl"
                tone="plum"
                className="size-20 text-2xl"
              />
              <div className="min-w-0 pt-1">
                <h3 className="font-serif text-[23px] font-semibold leading-tight text-navy">
                  {selected.name}
                </h3>
                {selected.title && (
                  <p className="mt-0.5 text-[13.5px] text-ink-muted">
                    {selected.title}
                  </p>
                )}
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {selected.specialization && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-soft px-3 py-1 text-[12px] font-medium text-navy">
                      <Sparkles size={13} className="text-plum" />
                      {selected.specialization}
                    </span>
                  )}
                  {typeof selected.experienceYears === "number" && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-soft px-3 py-1 text-[12px] font-medium text-navy">
                      <Award size={13} className="text-plum" />
                      {selected.experienceYears}+ years experience
                    </span>
                  )}
                </div>
              </div>
            </div>

            {selected.topic && (
              <div className="mt-5 flex items-start gap-2.5 rounded-[12px] bg-plum/5 p-3.5">
                <GraduationCap size={18} className="mt-0.5 shrink-0 text-plum" />
                <p className="text-[13.5px] text-ink-soft">
                  <span className="font-semibold text-plum-dark">
                    Teaches on this course:
                  </span>{" "}
                  {selected.topic}
                </p>
              </div>
            )}

            {selected.bio ? (
              <div className="mt-5">
                <h4 className="mb-1.5 text-[13px] font-bold uppercase tracking-wide text-ink-muted">
                  About
                </h4>
                <p className="whitespace-pre-line text-[14px] leading-relaxed text-ink-soft">
                  {selected.bio}
                </p>
              </div>
            ) : (
              <p className="mt-5 text-[13.5px] italic text-ink-muted">
                No additional profile details available yet.
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
