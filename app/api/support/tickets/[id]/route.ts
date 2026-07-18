import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { SupportTicket } from "@/models/SupportTicket";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { serializeTicketStudent } from "@/lib/serializers";

const PatchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("reply"),
    body: z.string().trim().min(1, "Reply cannot be empty").max(5000),
  }),
  z.object({ action: z.literal("close") }),
  z.object({ action: z.literal("reopen") }),
]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    const parsed = PatchSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    await dbConnect();
    const ticket = await SupportTicket.findById(id);
    // Scope to owner — a 404 avoids leaking the existence of others' tickets.
    if (!ticket || String(ticket.userId) !== user.id) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const data = parsed.data;
    if (data.action === "reply") {
      ticket.messages.push({
        authorId: user.id,
        authorRole: "student",
        body: data.body,
      });
      // A student reply always re-opens the conversation.
      ticket.status = "open";
    } else if (data.action === "close") {
      ticket.status = "closed";
    } else if (data.action === "reopen") {
      ticket.status = "open";
    }

    await ticket.save();
    return NextResponse.json({ ticket: serializeTicketStudent(ticket) });
  } catch (err) {
    return errorResponse(err);
  }
}
