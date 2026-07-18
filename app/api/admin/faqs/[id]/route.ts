import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { FaqItem } from "@/models/FaqItem";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeFaq } from "@/lib/serializers";

const UpdateSchema = z.object({
  question: z.string().trim().min(3).max(300).optional(),
  answer: z.string().trim().min(3).max(5000).optional(),
  order: z.number().int().optional(),
  isPublished: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    const parsed = UpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    await dbConnect();
    const faq = await FaqItem.findById(id);
    if (!faq) {
      return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
    }
    const data = parsed.data;
    if (data.question !== undefined) faq.question = data.question;
    if (data.answer !== undefined) faq.answer = data.answer;
    if (data.order !== undefined) faq.order = data.order;
    if (data.isPublished !== undefined) faq.isPublished = data.isPublished;
    await faq.save();
    return NextResponse.json({ faq: serializeFaq(faq) });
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
    await FaqItem.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
