import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { dbConnect } from "@/lib/db";
import { SupportTicket } from "@/models/SupportTicket";
import { FaqItem } from "@/models/FaqItem";
import { getSettings } from "@/models/Settings";
import { serializeTicketStudent, serializeFaq } from "@/lib/serializers";
import { HelpCentreView } from "@/components/student/HelpCentreView";

export const dynamic = "force-dynamic";

export default async function SupportPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/app/support");

  await dbConnect();
  const [tickets, faqs, settings] = await Promise.all([
    SupportTicket.find({ userId: session.user.id }).sort({ updatedAt: -1 }),
    FaqItem.find({ isPublished: true }).sort({ order: 1, createdAt: 1 }),
    getSettings(),
  ]);

  return (
    <HelpCentreView
      tickets={tickets.map(serializeTicketStudent)}
      faqs={faqs.map(serializeFaq)}
      contact={{
        schoolName: settings.schoolName ?? "",
        email: settings.supportEmail ?? "",
        phone: settings.supportPhone ?? "",
        whatsapp: settings.whatsappCommunityUrl ?? "",
      }}
    />
  );
}
