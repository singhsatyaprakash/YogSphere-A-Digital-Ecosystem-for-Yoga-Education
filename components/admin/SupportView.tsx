"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Send,
  Trash2,
  Plus,
  StickyNote,
  Lock,
  Inbox,
} from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Textarea, Field } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge, Pill } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Table, Th, Td } from "@/components/ui/Table";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import type { AdminTicket, PublicFaq } from "@/lib/serializers";
import {
  categoryLabel,
  STATUS_TONE,
  STATUS_LABEL_ADMIN,
} from "@/lib/support";

type Status = AdminTicket["status"];

const CATEGORY_TONE: Record<
  string,
  "green" | "plum" | "gold" | "blue" | "terracotta" | "gray"
> = {
  billing: "gold",
  course: "plum",
  technical: "blue",
  certificate: "green",
  account: "terracotta",
  other: "gray",
};

function formatDateTime(iso: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

const STATUS_FILTERS: { value: Status | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "pending", label: "Awaiting student" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

export function SupportView({
  tickets,
  faqs,
}: {
  tickets: AdminTicket[];
  faqs: PublicFaq[];
}) {
  const [tab, setTab] = useState<"tickets" | "faq">("tickets");

  return (
    <div className="space-y-5">
      <Tabs
        tabs={[
          { value: "tickets", label: "Tickets" },
          { value: "faq", label: "FAQ" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === "tickets" ? (
        <TicketsPanel tickets={tickets} />
      ) : (
        <FaqPanel faqs={faqs} />
      )}
    </div>
  );
}

/* ------------------------------- Tickets ------------------------------- */

function TicketsPanel({ tickets }: { tickets: AdminTicket[] }) {
  const [list, setList] = useState<AdminTicket[]>(tickets);
  const [status, setStatus] = useState<Status | "all">("all");
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return list.filter((t) => {
      if (status !== "all" && t.status !== status) return false;
      if (
        query &&
        !t.subject.toLowerCase().includes(query) &&
        !t.student.name.toLowerCase().includes(query) &&
        !t.student.email.toLowerCase().includes(query)
      )
        return false;
      return true;
    });
  }, [list, status, q]);

  const openCount = list.filter((t) => t.status === "open").length;
  const selected = list.find((t) => t.id === selectedId) ?? null;

  function upsert(t: AdminTicket) {
    setList((prev) => prev.map((x) => (x.id === t.id ? t : x)));
  }
  function remove(id: string) {
    setList((prev) => prev.filter((x) => x.id !== id));
  }

  return (
    <Card>
      <CardHeader className="flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <CardTitle className="flex items-center gap-2">
          Support tickets
          {openCount > 0 && (
            <span className="rounded-full bg-plum px-2 py-0.5 text-[11px] font-bold text-white">
              {openCount} open
            </span>
          )}
        </CardTitle>
        <div className="relative sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search subject or student…"
            className="pl-9"
          />
        </div>
      </CardHeader>
      <CardBody className="space-y-4">
        <Tabs
          tabs={STATUS_FILTERS}
          active={status}
          onChange={setStatus}
          className="flex-wrap"
        />
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Inbox size={26} />}
            title="No tickets here"
            description="Tickets submitted by students will appear in this queue."
          />
        ) : (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>Student</Th>
                  <Th>Subject</Th>
                  <Th>Category</Th>
                  <Th>Status</Th>
                  <Th>Updated</Th>
                  <Th className="text-right">Action</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <Td>
                      <p className="font-semibold text-navy">
                        {t.student.name}
                      </p>
                      <p className="text-[11.5px] text-ink-muted">
                        {t.student.email}
                      </p>
                    </Td>
                    <Td className="max-w-[240px] truncate whitespace-normal text-ink-soft">
                      {t.subject}
                    </Td>
                    <Td>
                      <Badge tone={CATEGORY_TONE[t.category] ?? "gray"}>
                        {categoryLabel(t.category)}
                      </Badge>
                    </Td>
                    <Td>
                      <Pill tone={STATUS_TONE[t.status]}>
                        {STATUS_LABEL_ADMIN[t.status]}
                      </Pill>
                    </Td>
                    <Td className="text-ink-soft">
                      {formatDateTime(t.updatedAt)}
                    </Td>
                    <Td className="text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(t.id)}
                        className="cursor-pointer rounded px-2 py-1 text-[11.5px] font-semibold text-plum-dark transition-colors hover:bg-plum-soft"
                      >
                        Open
                      </button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        )}
      </CardBody>

      <TicketModal
        ticket={selected}
        onClose={() => setSelectedId(null)}
        onUpdated={upsert}
        onDeleted={(id) => {
          remove(id);
          setSelectedId(null);
        }}
      />
    </Card>
  );
}

function TicketModal({
  ticket,
  onClose,
  onUpdated,
  onDeleted,
}: {
  ticket: AdminTicket | null;
  onClose: () => void;
  onUpdated: (t: AdminTicket) => void;
  onDeleted: (id: string) => void;
}) {
  const [reply, setReply] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  async function patch(payload: Record<string, unknown>, done?: () => void) {
    if (!ticket) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/support/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Action failed", "error");
        return;
      }
      onUpdated(data.ticket as AdminTicket);
      done?.();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!ticket) return;
    if (!window.confirm("Delete this ticket permanently?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/support/${ticket.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast("Ticket deleted");
        onDeleted(ticket.id);
      } else {
        toast("Delete failed", "error");
      }
    } finally {
      setBusy(false);
    }
  }

  if (!ticket) return null;

  const allStatusActions: { label: string; status: Status }[] = [
    { label: "Mark resolved", status: "resolved" },
    { label: "Close", status: "closed" },
    { label: "Re-open", status: "open" },
  ];
  const statusActions = allStatusActions.filter(
    (a) => a.status !== ticket.status
  );

  return (
    <Modal open={!!ticket} onClose={onClose} wide>
      <div className="mb-4 flex items-start gap-3 pr-8">
        <div className="min-w-0 flex-1">
          <h2 className="text-[18px] font-semibold text-navy">
            {ticket.subject}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-ink-muted">
            {ticket.student.name} · {ticket.student.email} ·{" "}
            {categoryLabel(ticket.category)}
          </p>
        </div>
        <Pill tone={STATUS_TONE[ticket.status]}>
          {STATUS_LABEL_ADMIN[ticket.status]}
        </Pill>
      </div>

      {/* Conversation */}
      <div className="mb-4 max-h-[38vh] space-y-3 overflow-y-auto rounded-[12px] border border-sand bg-[#fdfcfa] p-4">
        {ticket.messages.map((m) => {
          const staff = m.authorRole === "admin";
          return (
            <div
              key={m.id}
              className={cn("flex", staff ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[80%] rounded-[12px] px-3.5 py-2.5",
                  staff
                    ? "bg-navy text-white"
                    : "border border-sand bg-white text-ink"
                )}
              >
                <p
                  className={cn(
                    "mb-1 text-[10.5px] font-bold uppercase tracking-wide",
                    staff ? "text-white/70" : "text-plum"
                  )}
                >
                  {staff ? "You (support)" : ticket.student.name}
                </p>
                <p className="whitespace-pre-line text-[13.5px] leading-relaxed">
                  {m.body}
                </p>
                <p
                  className={cn(
                    "mt-1 text-[10.5px]",
                    staff ? "text-white/60" : "text-ink-muted"
                  )}
                >
                  {formatDateTime(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reply */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (reply.trim()) patch({ action: "reply", body: reply }, () => setReply(""));
        }}
        className="mb-4 space-y-2"
      >
        <Textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={3}
          placeholder="Write a reply to the student…"
        />
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {statusActions.map((a) => (
              <Button
                key={a.status}
                type="button"
                size="sm"
                variant="ghost"
                disabled={busy}
                onClick={() => patch({ action: "status", status: a.status })}
              >
                {a.label}
              </Button>
            ))}
          </div>
          <Button type="submit" disabled={busy || !reply.trim()}>
            <Send size={15} /> Send reply
          </Button>
        </div>
      </form>

      {/* Internal notes */}
      <div className="rounded-[12px] border border-gold/40 bg-gold-soft/40 p-4">
        <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-gold-dark">
          <Lock size={13} /> Internal notes — staff only
        </p>
        {ticket.internalNotes.length > 0 && (
          <ul className="mb-3 space-y-2">
            {ticket.internalNotes.map((n) => (
              <li
                key={n.id}
                className="rounded-[9px] border border-gold/30 bg-white/70 px-3 py-2"
              >
                <p className="whitespace-pre-line text-[13px] text-ink">
                  {n.body}
                </p>
                <p className="mt-1 text-[10.5px] text-ink-muted">
                  {formatDateTime(n.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (note.trim()) patch({ action: "note", body: note }, () => setNote(""));
          }}
          className="flex items-end gap-2"
        >
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a private note…"
            className="flex-1"
          />
          <Button
            type="submit"
            size="sm"
            variant="ghost"
            disabled={busy || !note.trim()}
          >
            <StickyNote size={14} /> Add
          </Button>
        </form>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={handleDelete}
          disabled={busy}
          className="flex cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-[12px] font-semibold text-ink-muted transition-colors hover:text-red-600 disabled:opacity-50"
        >
          <Trash2 size={14} /> Delete ticket
        </button>
      </div>
    </Modal>
  );
}

/* --------------------------------- FAQ --------------------------------- */

function FaqPanel({ faqs }: { faqs: PublicFaq[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [list, setList] = useState<PublicFaq[]>(faqs);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/faqs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, answer, order: list.length }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not add FAQ", "error");
        return;
      }
      setList((prev) => [...prev, data.faq as PublicFaq]);
      setQuestion("");
      setAnswer("");
      toast("FAQ added");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function togglePublish(f: PublicFaq) {
    const res = await fetch(`/api/admin/faqs/${f.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !f.isPublished }),
    });
    const data = await res.json();
    if (res.ok) {
      setList((prev) => prev.map((x) => (x.id === f.id ? data.faq : x)));
      router.refresh();
    } else {
      toast(data.error ?? "Update failed", "error");
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this FAQ?")) return;
    const res = await fetch(`/api/admin/faqs/${id}`, { method: "DELETE" });
    if (res.ok) {
      setList((prev) => prev.filter((x) => x.id !== id));
      toast("FAQ deleted");
      router.refresh();
    } else {
      toast("Delete failed", "error");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
      <Card className="self-start">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus size={16} className="text-plum" /> New FAQ
          </CardTitle>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleCreate} className="space-y-4">
            <Field label="Question" htmlFor="faq-q">
              <Input
                id="faq-q"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                required
                placeholder="e.g. How do I download my certificate?"
              />
            </Field>
            <Field label="Answer" htmlFor="faq-a">
              <Textarea
                id="faq-a"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                required
                rows={5}
                placeholder="Write a clear, helpful answer…"
              />
            </Field>
            <Button type="submit" disabled={busy} className="w-full">
              <Plus size={15} /> {busy ? "Adding…" : "Add FAQ"}
            </Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Published FAQ</CardTitle>
        </CardHeader>
        <CardBody>
          {list.length === 0 ? (
            <p className="text-[13px] text-ink-muted">No FAQ items yet.</p>
          ) : (
            <ul className="divide-y divide-sand">
              {list.map((f) => (
                <li key={f.id} className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-[14px] font-semibold text-navy">
                          {f.question}
                        </p>
                        {!f.isPublished && <Pill tone="gray">Hidden</Pill>}
                      </div>
                      <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-ink-soft">
                        {f.answer}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => togglePublish(f)}
                        className="cursor-pointer rounded px-2 py-1 text-[11.5px] font-semibold text-plum-dark transition-colors hover:bg-plum-soft"
                      >
                        {f.isPublished ? "Hide" : "Publish"}
                      </button>
                      <button
                        type="button"
                        aria-label="Delete FAQ"
                        onClick={() => handleDelete(f.id)}
                        className="cursor-pointer rounded p-1.5 text-ink-muted transition-colors hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
