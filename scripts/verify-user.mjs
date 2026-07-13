/**
 * Manually mark a user's email as verified — a safety net for when Resend
 * delivery isn't working yet (e.g. to unblock the admin).
 *
 * Run with: node --env-file=.env.local scripts/verify-user.mjs <email>
 */
import mongoose from "mongoose";

const { MONGODB_URI } = process.env;
const email = process.argv[2]?.toLowerCase().trim();

if (!MONGODB_URI) {
  console.error("MONGODB_URI is not set. Aborting.");
  process.exit(1);
}
if (!email) {
  console.error("Usage: node --env-file=.env.local scripts/verify-user.mjs <email>");
  process.exit(1);
}

await mongoose.connect(MONGODB_URI, { dbName: "hariom_lms" });
const users = mongoose.connection.collection("users");

const res = await users.updateOne(
  { email },
  { $set: { emailVerified: true, updatedAt: new Date() } }
);

if (res.matchedCount === 0) {
  console.error(`✖ No user found with email: ${email}`);
} else {
  console.log(`✔ ${email} is now email-verified.`);
}

await mongoose.disconnect();
