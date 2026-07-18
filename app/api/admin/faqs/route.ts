import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { FaqItem } from "@/models/FaqItem";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeFaq } from "@/lib/serializers";

export async function GET() {
  try {
    await requireAdmin();
    await dbConnect();
    const docs = await FaqItem.find().sort({ order: 1, createdAt: 1 });
    return NextResponse.json({ faqs: docs.map(serializeFaq) });
  } catch (err) {
    return errorResponse(err);
  }
}

const CreateSchema = z.object({
  question: z.string().trim().min(3, "Question is too short").max(300),
  answer: z.string().trim().min(3, "Answer is too short").max(5000),
  order: z.number().int().optional(),
  isPublished: z.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const parsed = CreateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    await dbConnect();
    const faq = await FaqItem.create(parsed.data);
    return NextResponse.json({ faq: serializeFaq(faq) }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
