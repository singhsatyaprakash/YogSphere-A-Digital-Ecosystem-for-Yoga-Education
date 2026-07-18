"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea, Field } from "@/components/ui/Input";
import { StarRating } from "@/components/ui/StarRating";
import { useToast } from "@/components/ui/Toast";

export function ReviewPrompt({
  courseId,
  courseTitle,
  open,
  onClose,
  onSubmitted,
}: {
  courseId: string;
  courseTitle: string;
  open: boolean;
  onClose: () => void;
  onSubmitted: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1) {
      toast("Please choose a star rating", "error");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not submit review", "error");
        return;
      }
      toast("Thanks for your review — it'll appear once approved");
      onSubmitted();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} wide>
      <h2 className="mb-1 text-[18px] font-semibold text-navy">
        You&apos;re halfway there! 🎉
      </h2>
      <p className="mb-5 text-[13px] text-ink-muted">
        How are you finding <span className="font-semibold">{courseTitle}</span>?
        Your review helps other students.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Your rating">
          <StarRating value={rating} onChange={setRating} size={30} />
        </Field>
        <Field label="Comment (optional)" htmlFor="review-comment">
          <Textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            placeholder="What did you like? What could be better?"
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Maybe later
          </Button>
          <Button type="submit" disabled={busy}>
            <Send size={15} /> {busy ? "Submitting…" : "Submit review"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
