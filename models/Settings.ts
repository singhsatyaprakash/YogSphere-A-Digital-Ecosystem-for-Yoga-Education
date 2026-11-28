import { Schema, model, models, type InferSchemaType } from "mongoose";

const SettingsSchema = new Schema(
  {
    schoolName: { type: String, default: "YogSphere - Yoga Vidya School" },
    supportEmail: { type: String, default: "" },
    supportPhone: { type: String, default: "" },
    whatsappCommunityUrl: { type: String, default: "" },
    instagramUrl: { type: String, default: "" },
    facebookUrl: { type: String, default: "" },
    youtubeUrl: { type: String, default: "" },
    certificateSignatoryName: { type: String, default: "" },
    certificateSignatoryTitle: { type: String, default: "" },
    // Platform fee added on top of the course price at checkout.
    platformFeeType: {
      type: String,
      enum: ["none", "percent", "fixed"],
      default: "none",
    },
    platformFeeValue: { type: Number, default: 0, min: 0 },
    platformFeeLabel: { type: String, default: "Platform fee" },
    // USD → INR rate used to charge Razorpay (which settles in rupees) from
    // the USD prices the platform stores. 0 = unset, which hides Razorpay
    // checkout entirely.
    usdToInrRate: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export type SettingsType = InferSchemaType<typeof SettingsSchema>;

export const Settings = models.Settings || model("Settings", SettingsSchema);

/** Load the singleton settings doc, creating it with defaults if absent. */
export async function getSettings() {
  return Settings.findOneAndUpdate(
    {},
    { $setOnInsert: {} },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
}
