import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Session user or throws 401. For API route handlers. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) throw new HttpError(401, "Not authenticated");
  return session.user;
}

/**
 * Single-device guard: true if this session's sid still matches the account's
 * currently-active device. Both-missing is treated as a match, so sessions that
 * predate this feature are grandfathered until the next login sets an sid.
 */
export async function isSessionActive(user: { id: string; sid?: string }) {
  await dbConnect();
  const doc = await User.findById(user.id).select("activeSessionId");
  return (doc?.activeSessionId ?? null) === (user.sid ?? null);
}

/** Admin session user or throws 401/403. For API route handlers. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") throw new HttpError(403, "Admin access required");
  return user;
}

/** Convert thrown HttpError (or unknown error) into a JSON response. */
export function errorResponse(err: unknown) {
  if (err instanceof HttpError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  console.error(err);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
