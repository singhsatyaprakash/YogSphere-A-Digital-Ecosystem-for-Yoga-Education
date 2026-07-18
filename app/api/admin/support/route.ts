import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import {
  SupportTicket,
  TICKET_CATEGORIES,
  TICKET_STATUSES,
} from "@/models/SupportTicket";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeTicketAdmin, type AdminTicket } from "@/lib/serializers";

// Sort weight so unresolved tickets surface first within the "All" view.
const STATUS_WEIGHT: Record<AdminTicket["status"], number> = {
  open: 0,
  pending: 1,
  resolved: 2,
  closed: 3,
};

export async function GET(request: Request) {
  try {
    await requireAdmin();
    await dbConnect();

    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const category = url.searchParams.get("category");
    const q = url.searchParams.get("q")?.trim();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};
    if (status && (TICKET_STATUSES as readonly string[]).includes(status)) {
      filter.status = status;
    }
    if (
      category &&
      (TICKET_CATEGORIES as readonly string[]).includes(category)
    ) {
      filter.category = category;
    }
    if (q) {
      filter.subject = { $regex: q, $options: "i" };
    }

    const docs = await SupportTicket.find(filter)
      .populate("userId", "name email")
      .sort({ updatedAt: -1 })
      .limit(300);

    // Stable secondary sort by status keeps updatedAt order within each group.
    const tickets = docs
      .map(serializeTicketAdmin)
      .sort((a, b) => STATUS_WEIGHT[a.status] - STATUS_WEIGHT[b.status]);

    return NextResponse.json({ tickets });
  } catch (err) {
    return errorResponse(err);
  }
}
