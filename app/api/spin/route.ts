import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { requireUser, errorResponse } from "@/lib/auth-helpers";
import { pickSpinPercent, createSpinCoupon } from "@/lib/spin";

/** Current user's spin status — the popup uses this to show the wheel vs the prize. */
export async function GET() {
  try {
    const sessionUser = await requireUser();
    await dbConnect();
    const user = await User.findById(sessionUser.id).select(
      "spinUsed spinPercent spinCouponCode"
    );
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({
      spun: Boolean(user.spinUsed),
      percent: user.spinPercent ?? undefined,
      couponCode: user.spinCouponCode ?? undefined,
    });
  } catch (err) {
    return errorResponse(err);
  }
}

/** Perform the one-time spin: award a percent + generate a single-use coupon. */
export async function POST() {
  try {
    const sessionUser = await requireUser();
    await dbConnect();

    // Atomic one-time guard: only the request that flips spinUsed false→true
    // proceeds to generate a coupon. Prevents double-spend under races.
    const claimed = await User.findOneAndUpdate(
      { _id: sessionUser.id, spinUsed: { $ne: true } },
      { $set: { spinUsed: true, spinAt: new Date() } },
      { new: true }
    );

    if (!claimed) {
      // Already spun — return the existing prize so the client can show it.
      const user = await User.findById(sessionUser.id).select(
        "spinPercent spinCouponCode"
      );
      return NextResponse.json({
        spun: true,
        alreadySpun: true,
        percent: user?.spinPercent ?? undefined,
        couponCode: user?.spinCouponCode ?? undefined,
      });
    }

    try {
      const percent = pickSpinPercent();
      const couponCode = await createSpinCoupon(percent);
      await User.updateOne(
        { _id: sessionUser.id },
        { $set: { spinPercent: percent, spinCouponCode: couponCode } }
      );
      return NextResponse.json({ spun: true, percent, couponCode });
    } catch (err) {
      // Roll back the claim so the user can try again on a transient failure.
      await User.updateOne(
        { _id: sessionUser.id },
        { $set: { spinUsed: false }, $unset: { spinAt: "" } }
      );
      throw err;
    }
  } catch (err) {
    return errorResponse(err);
  }
}
