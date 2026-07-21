import { Schema, model, models, type InferSchemaType } from "mongoose";

export const CONTACT_STATUSES = ["new", "read", "archived"] as const;

/**
 * A message sent through the public website contact form. The submitter's email
 * is verified via a one-time code before the record is created, so every stored
 * submission has a confirmed email address.
 */
const ContactSubmissionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    message: { type: String, trim: true },
    status: { type: String, enum: CONTACT_STATUSES, default: "new" },
  },
  { timestamps: true }
);

export type ContactSubmissionType = InferSchemaType<typeof ContactSubmissionSchema>;

export const ContactSubmission =
  models.ContactSubmission || model("ContactSubmission", ContactSubmissionSchema);
