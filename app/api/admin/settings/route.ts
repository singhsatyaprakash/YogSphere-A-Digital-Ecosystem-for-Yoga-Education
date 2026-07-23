import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Settings, getSettings } from "@/models/Settings";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";

export async function GET() {
  try {
    await requireAdmin();
    await dbConnect();
    const settings = await getSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    return errorResponse(err);
  }
}

const UpdateSchema = z.object({
  schoolName: z.string().trim().max(200).optional(),
  supportEmail: z.string().trim().max(200).optional(),
  supportPhone: z.string().trim().max(50).optional(),
  whatsappCommunityUrl: z.string().trim().max(500).optional(),
  instagramUrl: z.string().trim().max(500).optional(),
  facebookUrl: z.string().trim().max(500).optional(),
  youtubeUrl: z.string().trim().max(500).optional(),
  certificateSignatoryName: z.string().trim().max(120).optional(),
  certificateSignatoryTitle: z.string().trim().max(120).optional(),
  platformFeeType: z.enum(["none", "percent", "fixed"]).optional(),
  platformFeeValue: z.number().min(0).optional(),
  platformFeeLabel: z.string().trim().max(60).optional(),
  usdToInrRate: z.number().min(0).max(1000).optional(),
});

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = UpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    await dbConnect();
    const settings = await Settings.findOneAndUpdate({}, parsed.data, {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    });
    return NextResponse.json({ settings });
  } catch (err) {
    return errorResponse(err);
  }
}
