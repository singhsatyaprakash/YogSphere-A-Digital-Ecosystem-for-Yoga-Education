import { Schema, model, models, type InferSchemaType } from "mongoose";

const SettingsSchema = new Schema(
  {
    fxRateINRPerUSD: { type: Number, default: 83.5 },
    schoolName: { type: String, default: "Hari Om Yoga Vidya School" },
    supportEmail: { type: String, default: "" },
    supportPhone: { type: String, default: "" },
    whatsappCommunityUrl: { type: String, default: "" },
    instagramUrl: { type: String, default: "" },
    facebookUrl: { type: String, default: "" },
    youtubeUrl: { type: String, default: "" },
    certificateSignatoryName: { type: String, default: "" },
    certificateSignatoryTitle: { type: String, default: "" },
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
