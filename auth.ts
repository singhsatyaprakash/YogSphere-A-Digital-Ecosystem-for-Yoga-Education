import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { confirmDeviceTakeover } from "@/lib/verification";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    // Auth.js v5 auto-reads AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET from env.
    Google,
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        // Optional device-takeover code (single-device sign-in). Required only
        // when another device already holds the active session.
        otp: { label: "Code", type: "text" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").toLowerCase().trim();
        const password = String(credentials?.password ?? "");
        const otp = String(credentials?.otp ?? "").trim();
        if (!email || !password) return null;

        await dbConnect();
        const user = await User.findOne({ email });
        if (!user) return null;
        // Google-only accounts have no password.
        if (!user.passwordHash) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        // Block login until the emailed 6-digit code has been confirmed.
        if (!user.emailVerified) return null;

        // Single-device guard: if another device already holds the active
        // session, require a valid email OTP before this login can take over.
        // Enforced here (not just in the UI) so it cannot be bypassed by
        // calling signIn directly. A fresh login with no active session, or a
        // Google login, skips this (Google keeps silent newest-wins).
        if (user.activeSessionId) {
          if (!otp) return null;
          const result = await confirmDeviceTakeover(email, otp);
          if (!result.ok) return null;
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role as "student" | "admin",
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    // DB-aware: upsert + auto-link the Google user by email (kept here, not in
    // auth.config.ts, so the edge-safe config stays free of DB imports).
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        const email = user.email?.toLowerCase();
        if (!email) return false;
        await dbConnect();
        await User.updateOne(
          { email },
          {
            $setOnInsert: {
              name: user.name ?? profile?.name ?? "Yogi",
              email,
              role: "student",
              provider: "google",
            },
            $set: {
              // Google verifies the email for us; also links an existing
              // password account (same email) as verified.
              emailVerified: true,
              ...(user.image ? { avatarUrl: user.image } : {}),
            },
          },
          { upsert: true }
        );
      }
      return true;
    },
    // Google's `user.id` is the Google `sub`, not our Mongo _id — resolve the
    // real id + role from the DB. Credentials keeps the id/role it returned.
    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider === "google") {
          const email = (user.email ?? (token.email as string) ?? "").toLowerCase();
          if (email) {
            await dbConnect();
            const dbUser = await User.findOne({ email });
            if (dbUser) {
              token.id = dbUser._id.toString();
              token.role = dbUser.role;
            }
          }
        } else {
          token.id = user.id;
          token.role = user.role ?? "student";
        }

        // Single-device guard: mint a fresh session id on every login and store
        // it on the user. This overwrites any previous sid, so an older device's
        // JWT (which still carries the old sid) no longer matches and is signed
        // out on its next dashboard request / poll. "Newest login wins."
        if (token.id) {
          const sid = crypto.randomUUID();
          await dbConnect();
          await User.updateOne(
            { _id: token.id },
            { $set: { activeSessionId: sid } }
          );
          token.sid = sid;
        }
      }
      return token;
    },
  },
  events: {
    // Clear the active-session marker on a clean logout — but only if the
    // device logging out is the one currently holding the session. A kicked
    // device's forced signOut carries the old sid, so it won't match and can't
    // wipe the session the new device just took over. Freeing the slot here
    // means the next login is friction-free (no takeover OTP) until a device
    // is genuinely active again.
    async signOut(message) {
      const token = "token" in message ? message.token : null;
      if (token?.id && token?.sid) {
        await dbConnect();
        await User.updateOne(
          { _id: token.id, activeSessionId: token.sid },
          { $set: { activeSessionId: null } }
        );
      }
    },
  },
});
