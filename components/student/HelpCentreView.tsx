"use client";

import { useState } from "react";
import {
  LifeBuoy,
  Plus,
  Mail,
  Phone,
  MessageCircle,
  ChevronDown,
  Send,
  Ticket as TicketIcon,
} from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input, Textarea, Select, Field } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import type { StudentTicket, PublicFaq } from "@/lib/serializers";
import {
  CATEGORY_LABELS,
  categoryLabel,
  STATUS_TONE,
  STATUS_LABEL_STUDENT,
} from "@/lib/support";

type Contact = {
  schoolName: string;
  email: string;
  phone: string;
  whatsapp: string;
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

export function HelpCentreView({
  tickets,
  faqs,
  contact,
}: {
  tickets: StudentTicket[];
  faqs: PublicFaq[];
  contact: Contact;
}) {
  const [list, setList] = useState<StudentTicket[]>(tickets);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const { toast } = useToast();

  const selected = list.find((t) => t.id === selectedId) ?? null;

  function upsert(ticket: StudentTicket) {
    setList((prev) => {
      const idx = prev.findIndex((t) => t.id === ticket.id);
      if (idx === -1) return [ticket, ...prev];
      const next = [...prev];
      next[idx] = ticket;
      return next;
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {/* My tickets */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TicketIcon size={16} className="text-plum" /> My support tickets
            </CardTitle>
            <Button size="sm" onClick={() => setNewOpen(true)}>
              <Plus size={15} /> New ticket
            </Button>
          </CardHeader>
          <CardBody>
            {list.length === 0 ? (
              <EmptyState
                icon={<LifeBuoy size={26} />}
                title="No tickets yet"
                description="Have a question or an issue? Open a ticket and our team will get back to you."
                action={
                  <Button size="sm" onClick={() => setNewOpen(true)}>
                    <Plus size={15} /> New ticket
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-sand">
                {list.map((t) => {
                  const last = t.messages[t.messages.length - 1];
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(t.id)}
                        className="flex w-full items-start gap-3 py-3.5 text-left transition-colors hover:bg-cream/60"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-[14px] font-semibold text-navy">
                              {t.subject}
                            </p>
                            <Pill tone={STATUS_TONE[t.status]}>
                              {STATUS_LABEL_STUDENT[t.status]}
                            </Pill>
                          </div>
                          <p className="mt-0.5 truncate text-[12.5px] text-ink-muted">
                            {categoryLabel(t.category)}
                            {last ? ` · ${last.body}` : ""}
                          </p>
                        </div>
                        <span className="shrink-0 text-[11.5px] text-ink-muted">
                          {formatDateTime(t.updatedAt)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>

        {/* FAQ */}
        {faqs.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Frequently asked questions</CardTitle>
            </CardHeader>
            <CardBody className="space-y-2">
              {faqs.map((f) => {
                const isOpen = openFaq === f.id;
                return (
                  <div
                    key={f.id}
                    className="rounded-[10px] border border-sand bg-[#fdfcfa]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : f.id)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                    >
                      <span className="text-[13.5px] font-semibold text-navy">
                        {f.question}
                      </span>
                      <ChevronDown
                        size={16}
                        className={cn(
                          "shrink-0 text-ink-muted transition-transform",
                          isOpen && "rotate-180"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <p className="whitespace-pre-line px-4 pb-4 text-[13px] leading-relaxed text-ink-soft">
                        {f.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </CardBody>
          </Card>
        )}
      </div>

      {/* Contact */}
      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Contact us</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            <p className="text-[12.5px] text-ink-muted">
              Prefer to reach us directly? Use any of the options below.
            </p>
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-3 rounded-[10px] border border-sand bg-white p-3 transition-colors hover:border-plum/40"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-plum-soft text-plum-dark">
                  <Mail size={16} />
                </span>
                <span className="min-w-0">
                  <p className="text-[12px] font-semibold text-navy">Email</p>
                  <p className="truncate text-[12px] text-ink-muted">
                    {contact.email}
                  </p>
                </span>
              </a>
            )}
            {contact.phone && (
              <a
                href={`tel:${contact.phone}`}
                className="flex items-center gap-3 rounded-[10px] border border-sand bg-white p-3 transition-colors hover:border-plum/40"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e3f0fb] text-[#1e6fb8]">
                  <Phone size={16} />
                </span>
                <span className="min-w-0">
                  <p className="text-[12px] font-semibold text-navy">Phone</p>
                  <p className="truncate text-[12px] text-ink-muted">
                    {contact.phone}
                  </p>
                </span>
              </a>
            )}
            {contact.whatsapp && (
              <a
                href={contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-[10px] border border-sand bg-white p-3 transition-colors hover:border-plum/40"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-wa-green-soft text-wa-green-dark">
                  <MessageCircle size={16} />
                </span>
                <span className="min-w-0">
                  <p className="text-[12px] font-semibold text-navy">
                    WhatsApp community
                  </p>
                  <p className="truncate text-[12px] text-ink-muted">
                    Chat with us
                  </p>
                </span>
              </a>
            )}
            {!contact.email && !contact.phone && !contact.whatsapp && (
              <p className="text-[12.5px] text-ink-muted">
                Open a ticket above and our team will respond as soon as
                possible.
              </p>
            )}
          </CardBody>
        </Card>
      </aside>

      <NewTicketModal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        onCreated={(t) => {
          upsert(t);
          setNewOpen(false);
          setSelectedId(t.id);
          toast("Ticket submitted");
        }}
      />

      <ThreadModal
        ticket={selected}
        onClose={() => setSelectedId(null)}
        onUpdated={upsert}
      />
    </div>
  );
}

function NewTicketModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (t: StudentTicket) => void;
}) {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("other");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, category, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not submit ticket", "error");
        return;
      }
      setSubject("");
      setCategory("other");
      setBody("");
      onCreated(data.ticket as StudentTicket);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} wide>
      <h2 className="mb-1 text-[18px] font-semibold text-navy">New ticket</h2>
      <p className="mb-5 text-[13px] text-ink-muted">
        Tell us what you need help with and we&apos;ll get back to you.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Subject" htmlFor="ticket-subject">
          <Input
            id="ticket-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            placeholder="e.g. I can't access my course video"
          />
        </Field>
        <Field label="Category" htmlFor="ticket-category">
          <Select
            id="ticket-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="How can we help?" htmlFor="ticket-body">
          <Textarea
            id="ticket-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
            rows={5}
            placeholder="Describe your question or issue in detail…"
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            <Send size={15} /> {busy ? "Submitting…" : "Submit ticket"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ThreadModal({
  ticket,
  onClose,
  onUpdated,
}: {
  ticket: StudentTicket | null;
  onClose: () => void;
  onUpdated: (t: StudentTicket) => void;
}) {
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  async function patch(payload: Record<string, unknown>, done?: () => void) {
    if (!ticket) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/support/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Action failed", "error");
        return;
      }
      onUpdated(data.ticket as StudentTicket);
      done?.();
    } finally {
      setBusy(false);
    }
  }

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    await patch({ action: "reply", body: reply }, () => setReply(""));
  }

  if (!ticket) return null;
  const closed = ticket.status === "closed";

  return (
    <Modal open={!!ticket} onClose={onClose} wide>
      <div className="mb-4 flex items-start gap-3 pr-8">
        <div className="min-w-0 flex-1">
          <h2 className="text-[18px] font-semibold text-navy">
            {ticket.subject}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-ink-muted">
            {categoryLabel(ticket.category)}
          </p>
        </div>
        <Pill tone={STATUS_TONE[ticket.status]}>
          {STATUS_LABEL_STUDENT[ticket.status]}
        </Pill>
      </div>

      <div className="mb-4 max-h-[46vh] space-y-3 overflow-y-auto rounded-[12px] border border-sand bg-[#fdfcfa] p-4">
        {ticket.messages.map((m) => {
          const mine = m.authorRole === "student";
          return (
            <div
              key={m.id}
              className={cn("flex", mine ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[80%] rounded-[12px] px-3.5 py-2.5",
                  mine
                    ? "bg-plum text-white"
                    : "border border-sand bg-white text-ink"
                )}
              >
                <p
                  className={cn(
                    "mb-1 text-[10.5px] font-bold uppercase tracking-wide",
                    mine ? "text-white/70" : "text-plum"
                  )}
                >
                  {mine ? "You" : "Support team"}
                </p>
                <p className="whitespace-pre-line text-[13.5px] leading-relaxed">
                  {m.body}
                </p>
                <p
                  className={cn(
                    "mt-1 text-[10.5px]",
                    mine ? "text-white/60" : "text-ink-muted"
                  )}
                >
                  {formatDateTime(m.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleReply} className="space-y-3">
        <Textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={3}
          placeholder={
            closed ? "Reply to re-open this ticket…" : "Type your reply…"
          }
        />
        <div className="flex items-center justify-between gap-2">
          {closed ? (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => patch({ action: "reopen" })}
            >
              Re-open ticket
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => patch({ action: "close" })}
            >
              Close ticket
            </Button>
          )}
          <Button type="submit" disabled={busy || !reply.trim()}>
            <Send size={15} /> Send reply
          </Button>
        </div>
      </form>
    </Modal>
  );
}
