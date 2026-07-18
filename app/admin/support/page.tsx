import { dbConnect } from "@/lib/db";
import { SupportTicket } from "@/models/SupportTicket";
import { FaqItem } from "@/models/FaqItem";
import { serializeTicketAdmin, serializeFaq } from "@/lib/serializers";
import { SupportView } from "@/components/admin/SupportView";

export const dynamic = "force-dynamic";

export default async function AdminSupportPage() {
  await dbConnect();
  const [tickets, faqs] = await Promise.all([
    SupportTicket.find()
      .populate("userId", "name email")
      .sort({ updatedAt: -1 })
      .limit(300),
    FaqItem.find().sort({ order: 1, createdAt: 1 }),
  ]);

  return (
    <SupportView
      tickets={tickets.map(serializeTicketAdmin)}
      faqs={faqs.map(serializeFaq)}
    />
  );
}
