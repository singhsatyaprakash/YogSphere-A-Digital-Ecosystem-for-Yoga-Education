import { Schema, model, models, type InferSchemaType } from "mongoose";

export const TICKET_CATEGORIES = [
  "billing",
  "course",
  "technical",
  "certificate",
  "account",
  "other",
] as const;

export const TICKET_STATUSES = [
  "open",
  "pending",
  "resolved",
  "closed",
] as const;

const MessageSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    authorRole: { type: String, enum: ["student", "admin"], required: true },
    body: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const InternalNoteSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const SupportTicketSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subject: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: TICKET_CATEGORIES,
      default: "other",
    },
    status: {
      type: String,
      enum: TICKET_STATUSES,
      default: "open",
      index: true,
    },
    messages: { type: [MessageSchema], default: [] },
    // Admin-only — never serialized to the student.
    internalNotes: { type: [InternalNoteSchema], default: [] },
  },
  { timestamps: true }
);

export type SupportTicketType = InferSchemaType<typeof SupportTicketSchema>;

export const SupportTicket =
  models.SupportTicket || model("SupportTicket", SupportTicketSchema);
