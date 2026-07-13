import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    // Auth.js v5 auto-reads AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET from env.
    Google,
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").toLowerCase().trim();
        const password = String(credentials?.password ?? "");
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
      }
      return token;
    },
  },
});
