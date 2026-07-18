import type { StudentTicket } from "@/lib/serializers";

type Status = StudentTicket["status"];
type PillTone = "green" | "amber" | "red" | "blue" | "gray";

/** Ticket category → human label. Keys match the model's enum. */
export const CATEGORY_LABELS: Record<string, string> = {
  billing: "Billing & payments",
  course: "Course content",
  technical: "Technical issue",
  certificate: "Certificate",
  account: "Account & login",
  other: "Other",
};

export function categoryLabel(value: string) {
  return CATEGORY_LABELS[value] ?? "Other";
}

export const STATUS_TONE: Record<Status, PillTone> = {
  open: "blue",
  pending: "amber",
  resolved: "green",
  closed: "gray",
};

/** Wording shown to the student (whose "turn" it is). */
export const STATUS_LABEL_STUDENT: Record<Status, string> = {
  open: "Open",
  pending: "Awaiting your reply",
  resolved: "Resolved",
  closed: "Closed",
};

/** Wording shown to admins. */
export const STATUS_LABEL_ADMIN: Record<Status, string> = {
  open: "Needs reply",
  pending: "Awaiting student",
  resolved: "Resolved",
  closed: "Closed",
};
