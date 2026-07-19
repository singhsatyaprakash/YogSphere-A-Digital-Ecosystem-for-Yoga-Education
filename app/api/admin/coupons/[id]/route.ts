import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Coupon } from "@/models/Coupon";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";
import { serializeCoupon } from "@/lib/serializers";
import { parseExpiry } from "@/lib/coupons";

const CouponUpdateSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z0-9][A-Z0-9-]{1,31}$/,
      "Code must be 2–32 letters, numbers, or hyphens"
    )
    .optional(),
  discountType: z.enum(["percent", "fixed", "full"]).optional(),
  discountValue: z.number().positive().optional(),
  courseIds: z
    .array(z.string().refine((v) => Types.ObjectId.isValid(v), "Invalid course"))
    .optional(),
  maxRedemptions: z.number().int().min(1).nullable().optional(),
  expiresAt: z.string().trim().nullable().optional(),
  isActive: z.boolean().optional(),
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
    const body = await request.json();
    const parsed = CouponUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    await dbConnect();
    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
    }

    const data = parsed.data;

    if (data.code && data.code !== coupon.code) {
      const clash = await Coupon.findOne({ code: data.code, _id: { $ne: id } });
      if (clash) {
        return NextResponse.json(
          { error: "A coupon with this code already exists" },
          { status: 409 }
        );
      }
      coupon.code = data.code;
    }
    if (data.discountType !== undefined) coupon.discountType = data.discountType;
    if (data.discountValue !== undefined)
      coupon.discountValue = data.discountValue;
    if (data.courseIds !== undefined) coupon.courseIds = data.courseIds;
    if (data.isActive !== undefined) coupon.isActive = data.isActive;

    if (data.maxRedemptions !== undefined) {
      coupon.set("maxRedemptions", data.maxRedemptions ?? undefined);
    }
    if (data.expiresAt !== undefined) {
      if (data.expiresAt === null) {
        coupon.set("expiresAt", undefined);
      } else {
        const expiresAt = parseExpiry(data.expiresAt);
        if (expiresAt === null) {
          return NextResponse.json(
            { error: "Invalid expiry date" },
            { status: 400 }
          );
        }
        coupon.expiresAt = expiresAt;
      }
    }

    // Effective percent discounts must stay under 100%.
    if (coupon.discountType === "percent" && coupon.discountValue > 99) {
      return NextResponse.json(
        { error: "Percentage discount must be 99% or less" },
        { status: 400 }
      );
    }

    await coupon.save();
    return NextResponse.json({ coupon: serializeCoupon(coupon) });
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
    await Coupon.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
