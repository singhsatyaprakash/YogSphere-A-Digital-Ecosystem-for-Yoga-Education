import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { SupportTicket, TICKET_STATUSES } from "@/models/SupportTicket";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeTicketAdmin } from "@/lib/serializers";
import { sendTicketReplyEmail } from "@/lib/email";

const PatchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("reply"),
    body: z.string().trim().min(1, "Reply cannot be empty").max(5000),
  }),
  z.object({ action: z.literal("status"), status: z.enum(TICKET_STATUSES) }),
  z.object({
    action: z.literal("note"),
    body: z.string().trim().min(1, "Note cannot be empty").max(5000),
  }),
]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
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
    const ticket = await SupportTicket.findById(id).populate(
      "userId",
      "name email"
    );
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const data = parsed.data;
    let emailStudent = false;

    if (data.action === "reply") {
      ticket.messages.push({
        authorId: admin.id,
        authorRole: "admin",
        body: data.body,
      });
      // Admin replied — ball is now in the student's court.
      ticket.status = "pending";
      emailStudent = true;
    } else if (data.action === "status") {
      ticket.status = data.status;
    } else if (data.action === "note") {
      ticket.internalNotes.push({ authorId: admin.id, body: data.body });
    }

    await ticket.save();

    // Best-effort — never block the reply on the email.
    if (emailStudent && data.action === "reply") {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const student = ticket.userId as any;
      if (student?.email) {
        try {
          await sendTicketReplyEmail(student.email, {
            name: student.name,
            subject: ticket.subject,
            replyPreview: data.body,
            ticketUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/app/support`,
          });
        } catch (e) {
          console.error("Ticket reply email failed:", e);
        }
      }
    }

    return NextResponse.json({ ticket: serializeTicketAdmin(ticket) });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    await dbConnect();
    await SupportTicket.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
