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
        fxRateINRPerUSD: s.fxRateINRPerUSD,
        schoolName: s.schoolName ?? "",
        supportEmail: s.supportEmail ?? "",
        supportPhone: s.supportPhone ?? "",
        whatsappCommunityUrl: s.whatsappCommunityUrl ?? "",
        instagramUrl: s.instagramUrl ?? "",
        facebookUrl: s.facebookUrl ?? "",
        youtubeUrl: s.youtubeUrl ?? "",
        certificateSignatoryName: s.certificateSignatoryName ?? "",
        certificateSignatoryTitle: s.certificateSignatoryTitle ?? "",
      }}
    />
  );
}
