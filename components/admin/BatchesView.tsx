"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Layers, Plus, Trash2 } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Field } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Badge";
import { TableWrap, Table, Th, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";

export interface BatchItem {
  id: string;
  name: string;
  courseTitle: string;
  startDate: string;
  endDate?: string | null;
  studentCount: number;
}

export function BatchesView({
  batches,
  courseOptions,
}: {
  batches: BatchItem[];
  courseOptions: { id: string; title: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [courseId, setCourseId] = useState(courseOptions[0]?.id ?? "");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => Date.now());
  const router = useRouter();
  const { toast } = useToast();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          courseId,
          startDate,
          endDate: endDate || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not create batch", "error");
        return;
      }
      toast("Batch created");
      setOpen(false);
      setName("");
      setStartDate("");
      setEndDate("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string, batchName: string) {
    if (!window.confirm(`Delete batch "${batchName}"?`)) return;
    const res = await fetch(`/api/admin/batches/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Batch deleted");
      router.refresh();
    } else {
      toast("Delete failed", "error");
    }
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-[13.5px] text-ink-muted">
          Group students into cohorts for tracking and future live classes.
        </p>
        <Button onClick={() => setOpen(true)}>
          <Plus size={15} /> Create New Batch
        </Button>
      </div>

      {batches.length === 0 ? (
        <EmptyState
          icon={<Layers size={28} />}
          title="No batches yet"
          description="Create a batch to organize a cohort of students."
          action={
            <Button onClick={() => setOpen(true)}>
              <Plus size={15} /> Create New Batch
            </Button>
          }
        />
      ) : (
        <Card>
          <CardBody className="pt-5">
            <TableWrap>
              <Table>
                <thead>
                  <tr>
                    <Th>Batch</Th>
                    <Th>Course</Th>
                    <Th>Dates</Th>
                    <Th>Status</Th>
                    <Th></Th>
                  </tr>
                </thead>
                <tbody>
                  {batches.map((b) => {
                    const started = new Date(b.startDate).getTime() <= now;
                    const ended = b.endDate
                      ? new Date(b.endDate).getTime() < now
                      : false;
                    return (
                      <tr key={b.id}>
                        <Td className="font-semibold text-navy">{b.name}</Td>
                        <Td className="text-[13px]">{b.courseTitle}</Td>
                        <Td className="text-[12.5px] text-ink-muted">
                          {formatDate(b.startDate)}
                          {b.endDate ? ` – ${formatDate(b.endDate)}` : ""}
                        </Td>
                        <Td>
                          <Pill
                            tone={ended ? "blue" : started ? "green" : "amber"}
                          >
                            {ended ? "Completed" : started ? "Ongoing" : "Upcoming"}
                          </Pill>
                        </Td>
                        <Td>
                          <button
                            type="button"
                            aria-label="Delete batch"
                            onClick={() => handleDelete(b.id, b.name)}
                            className="cursor-pointer rounded p-1.5 text-ink-muted transition-colors hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </TableWrap>
          </CardBody>
        </Card>
      )}

      <Modal open={open} onClose={() => setOpen(false)}>
        <h2 className="mb-5 text-xl font-bold text-navy">Create New Batch</h2>
        <form onSubmit={handleCreate} className="space-y-4">
          <Field label="Batch Name" htmlFor="b-name">
            <Input
              id="b-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Batch 15 — Aug 2026"
              required
            />
          </Field>
          <Field label="Course" htmlFor="b-course">
            <Select
              id="b-course"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              required
            >
              {courseOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Start Date" htmlFor="b-start">
              <Input
                id="b-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </Field>
            <Field label="End Date (optional)" htmlFor="b-end">
              <Input
                id="b-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </Field>
          </div>
          <Button type="submit" disabled={busy} className="w-full" size="lg">
            {busy ? "Creating…" : "Create Batch"}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
