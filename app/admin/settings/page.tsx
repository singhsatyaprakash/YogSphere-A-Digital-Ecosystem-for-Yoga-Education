import { dbConnect } from "@/lib/db";
import { getSettings } from "@/models/Settings";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await dbConnect();
  const s = await getSettings();

  return (
    <SettingsForm
      initial={{
        schoolName: s.schoolName ?? "",
        supportEmail: s.supportEmail ?? "",
        supportPhone: s.supportPhone ?? "",
        whatsappCommunityUrl: s.whatsappCommunityUrl ?? "",
        instagramUrl: s.instagramUrl ?? "",
        facebookUrl: s.facebookUrl ?? "",
        youtubeUrl: s.youtubeUrl ?? "",
        certificateSignatoryName: s.certificateSignatoryName ?? "",
        certificateSignatoryTitle: s.certificateSignatoryTitle ?? "",
        platformFeeType: s.platformFeeType ?? "none",
        platformFeeValue: s.platformFeeValue ?? 0,
        platformFeeLabel: s.platformFeeLabel ?? "Platform fee",
        usdToInrRate: s.usdToInrRate ?? 0,
      }}
    />
  );
}
