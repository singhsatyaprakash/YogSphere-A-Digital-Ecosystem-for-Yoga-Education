import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Coupon } from "@/models/Coupon";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeCoupon } from "@/lib/serializers";
import { parseExpiry } from "@/lib/coupons";

export async function GET() {
  try {
    await requireAdmin();
    await dbConnect();
    const docs = await Coupon.find().sort({ createdAt: -1 });
    return NextResponse.json({ coupons: docs.map(serializeCoupon) });
  } catch (err) {
    return errorResponse(err);
  }
}

const CouponCreateSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(
        /^[A-Z0-9][A-Z0-9-]{1,31}$/,
        "Code must be 2–32 letters, numbers, or hyphens"
      ),
    discountType: z.enum(["percent", "fixed", "full"]),
    discountValue: z.number().positive(),
    courseIds: z
      .array(z.string().refine((v) => Types.ObjectId.isValid(v), "Invalid course"))
      .default([]),
    maxRedemptions: z.number().int().min(1).optional(),
    expiresAt: z.string().trim().optional(),
    isActive: z.boolean().default(true),
  })
  .refine((d) => d.discountType !== "percent" || d.discountValue <= 99, {
    message: "Percentage discount must be 99% or less",
    path: ["discountValue"],
  });

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = CouponCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const expiresAt = parseExpiry(parsed.data.expiresAt);
    if (expiresAt === null) {
      return NextResponse.json({ error: "Invalid expiry date" }, { status: 400 });
    }

    await dbConnect();
    const exists = await Coupon.findOne({ code: parsed.data.code });
    if (exists) {
      return NextResponse.json(
        { error: "A coupon with this code already exists" },
        { status: 409 }
      );
    }

    const coupon = await Coupon.create({
      code: parsed.data.code,
      discountType: parsed.data.discountType,
      discountValue: parsed.data.discountValue,
      courseIds: parsed.data.courseIds,
      maxRedemptions: parsed.data.maxRedemptions,
      expiresAt,
      isActive: parsed.data.isActive,
    });

    return NextResponse.json(
      { coupon: serializeCoupon(coupon) },
      { status: 201 }
    );
  } catch (err) {
    return errorResponse(err);
  }
}
