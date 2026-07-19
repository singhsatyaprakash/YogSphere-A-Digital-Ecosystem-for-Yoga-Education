"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import {
  PRESET_COURSE_TAGS,
  MAX_COURSE_TAGS,
  tagPillClass,
} from "@/lib/course-tags";

/**
 * Multi-tag picker for the course add/edit forms. Admins toggle preset tags
 * (each shown in its real pill color) and/or add custom ones; the resulting
 * string[] is lifted via onChange. Colors mirror what renders on public cards.
 */
export function CourseTagsField({
  value,
  onChange,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
}) {
  const [custom, setCustom] = useState("");
  const atLimit = value.length >= MAX_COURSE_TAGS;

  function toggle(tag: string) {
    if (value.includes(tag)) {
      onChange(value.filter((t) => t !== tag));
    } else if (!atLimit) {
      onChange([...value, tag]);
    }
  }

  function addCustom() {
    const t = custom.trim();
    if (!t || atLimit) return;
    if (!value.some((v) => v.toLowerCase() === t.toLowerCase())) {
      onChange([...value, t]);
    }
    setCustom("");
  }

  return (
    <div>
      {/* Selected tags — colored pills with a remove button */}
      {value.length > 0 ? (
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <span
              key={tag}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
                tagPillClass(tag)
              )}
            >
              {tag}
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={() => onChange(value.filter((t) => t !== tag))}
                className="cursor-pointer rounded-full p-0.5 hover:bg-black/15"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="mb-2.5 text-[12px] text-ink-muted">
          No tags yet. Pick a preset or add your own.
        </p>
      )}

      {/* Preset toggles — solid in their color when selected, outlined otherwise */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {PRESET_COURSE_TAGS.map((tag) => {
          const active = value.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => toggle(tag)}
              disabled={!active && atLimit}
              className={cn(
                "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                active
                  ? tagPillClass(tag)
                  : "border border-sand bg-white text-ink-soft hover:border-plum/50 hover:text-plum-dark"
              )}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Custom tag input */}
      <div className="flex items-center gap-2">
        <Input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Add a custom tag…"
          maxLength={40}
          disabled={atLimit}
          className="max-w-[240px]"
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={addCustom}
          disabled={atLimit || !custom.trim()}
        >
          <Plus size={14} /> Add
        </Button>
      </div>
      <p className="mt-1.5 text-[11px] text-ink-muted">
        Up to {MAX_COURSE_TAGS} tags. {value.length}/{MAX_COURSE_TAGS} used.
      </p>
    </div>
  );
}
