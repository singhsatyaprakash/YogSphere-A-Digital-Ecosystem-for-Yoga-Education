import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { SupportTicket, TICKET_CATEGORIES } from "@/models/SupportTicket";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { serializeTicketStudent } from "@/lib/serializers";

export async function GET() {
  try {
    const user = await requireUser();
    await dbConnect();
    const docs = await SupportTicket.find({ userId: user.id }).sort({
      updatedAt: -1,
    });
    return NextResponse.json({ tickets: docs.map(serializeTicketStudent) });
  } catch (err) {
    return errorResponse(err);
  }
}

const CreateSchema = z.object({
  subject: z.string().trim().min(3, "Subject is too short").max(160),
  category: z.enum(TICKET_CATEGORIES).default("other"),
  body: z.string().trim().min(5, "Please describe your issue").max(5000),
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const parsed = CreateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    await dbConnect();
    const ticket = await SupportTicket.create({
      userId: user.id,
      subject: parsed.data.subject,
      category: parsed.data.category,
      status: "open",
      messages: [
        {
          authorId: user.id,
          authorRole: "student",
          body: parsed.data.body,
        },
      ],
    });

    return NextResponse.json(
      { ticket: serializeTicketStudent(ticket) },
      { status: 201 }
    );
  } catch (err) {
    return errorResponse(err);
  }
}
