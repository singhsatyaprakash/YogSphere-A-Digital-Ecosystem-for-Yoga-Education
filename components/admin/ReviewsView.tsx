"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Trash2, Star as StarIcon } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Table, Th, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { StarRating } from "@/components/ui/StarRating";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";
import type { AdminReview } from "@/lib/serializers";

type Status = AdminReview["status"];

const STATUS_TABS: { value: Status | "all"; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
];

const STATUS_PILL: Record<Status, { tone: "amber" | "green" | "red"; label: string }> = {
  pending: { tone: "amber", label: "Pending" },
  approved: { tone: "green", label: "Approved" },
  rejected: { tone: "red", label: "Rejected" },
};

export function ReviewsView({ reviews }: { reviews: AdminReview[] }) {
  const [list, setList] = useState<AdminReview[]>(reviews);
  const [status, setStatus] = useState<Status | "all">("pending");
  const router = useRouter();
  const { toast } = useToast();

  const filtered = useMemo(
    () => (status === "all" ? list : list.filter((r) => r.status === status)),
    [list, status]
  );
  const pendingCount = list.filter((r) => r.status === "pending").length;

  async function moderate(id: string, action: "approve" | "reject") {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Action failed", "error");
      return;
    }
    setList((prev) => prev.map((r) => (r.id === id ? data.review : r)));
    toast(action === "approve" ? "Review approved" : "Review rejected");
    router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this review permanently?")) return;
    const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      setList((prev) => prev.filter((r) => r.id !== id));
      toast("Review deleted");
      router.refresh();
    } else {
      toast("Delete failed", "error");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Course reviews
          {pendingCount > 0 && (
            <span className="rounded-full bg-plum px-2 py-0.5 text-[11px] font-bold text-white">
              {pendingCount} pending
            </span>
          )}
        </CardTitle>
        <Tabs tabs={STATUS_TABS} active={status} onChange={setStatus} />
      </CardHeader>
      <CardBody>
        {filtered.length === 0 ? (
          <EmptyState
            icon={<StarIcon size={26} />}
            title="No reviews here"
            description="Reviews submitted by students appear here for moderation."
          />
        ) : (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>Student</Th>
                  <Th>Course</Th>
                  <Th>Rating</Th>
                  <Th>Comment</Th>
                  <Th>Status</Th>
                  <Th>Date</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <Td>
                      <p className="font-semibold text-navy">{r.student.name}</p>
                      <p className="text-[11.5px] text-ink-muted">
                        {r.student.email}
                      </p>
                    </Td>
                    <Td className="text-ink-soft">{r.course.title}</Td>
                    <Td>
                      <StarRating value={r.rating} size={14} />
                    </Td>
                    <Td className="max-w-[280px] whitespace-normal text-ink-soft">
                      {r.comment || <span className="text-ink-muted">—</span>}
                    </Td>
                    <Td>
                      <Pill tone={STATUS_PILL[r.status].tone}>
                        {STATUS_PILL[r.status].label}
                      </Pill>
                    </Td>
                    <Td className="text-ink-soft">{formatDate(r.createdAt)}</Td>
                    <Td className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {r.status !== "approved" && (
                          <button
                            type="button"
                            onClick={() => moderate(r.id, "approve")}
                            className="cursor-pointer rounded px-2 py-1 text-[11.5px] font-semibold text-[#1f8b4c] transition-colors hover:bg-wa-green-soft"
                          >
                            <Check size={13} className="inline" /> Approve
                          </button>
                        )}
                        {r.status !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => moderate(r.id, "reject")}
                            className="cursor-pointer rounded px-2 py-1 text-[11.5px] font-semibold text-plum-dark transition-colors hover:bg-plum-soft"
                          >
                            <X size={13} className="inline" /> Reject
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label="Delete review"
                          onClick={() => remove(r.id)}
                          className="cursor-pointer rounded p-1.5 text-ink-muted transition-colors hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        )}
      </CardBody>
    </Card>
  );
}
