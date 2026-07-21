import { NextResponse } from "next/server";
import { requireUser, isSessionActive, errorResponse } from "@/lib/auth-helpers";

// Single-device poll target. Returns whether this device's session is still the
// account's active one. The client (SessionEnforcer) signs out on { active: false }.
export async function GET() {
  try {
    const user = await requireUser();
    const active = await isSessionActive(user);
    return NextResponse.json({ active });
  } catch (err) {
    return errorResponse(err);
  }
}
