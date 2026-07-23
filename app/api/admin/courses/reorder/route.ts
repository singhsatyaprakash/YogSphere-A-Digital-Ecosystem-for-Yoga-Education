import { NextResponse } from "next/server";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Course } from "@/models/Course";
import { requireAdmin, errorResponse } from "@/lib/auth-helpers";

const ReorderSchema = z.object({
  /** Every course id, in the order they should appear. */
  ids: z.array(z.string().regex(/^[a-f\d]{24}$/i, "Invalid course id")).min(1),
});

/**
 * Rewrites `Course.order` to match the given sequence — the order the admin
 * dragged the cards into, which is also the order visitors see on /courses and
 * the landing grid.
 *
 * Requires the FULL set of course ids. A partial list would leave the omitted
 * courses holding stale indexes that collide with the new ones, silently
 * scrambling the very thing this endpoint exists to control.
 */
export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const parsed = ReorderSchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }
    const { ids } = parsed.data;

    if (new Set(ids).size !== ids.length) {
      return NextResponse.json(
        { error: "Duplicate course ids in the requested order" },
        { status: 400 }
      );
    }

    await dbConnect();
    const existing = await Course.find().select("_id");
    const known = new Set(existing.map((c: { _id: unknown }) => String(c._id)));
    if (ids.length !== known.size || ids.some((id) => !known.has(id))) {
      return NextResponse.json(
        { error: "The requested order must list every course exactly once" },
        { status: 400 }
      );
    }

    await Course.bulkWrite(
      ids.map((id, index) => ({
        updateOne: { filter: { _id: id }, update: { $set: { order: index } } },
      }))
    );

    return NextResponse.json({ ok: true, count: ids.length });
  } catch (err) {
    return errorResponse(err);
  }
}
