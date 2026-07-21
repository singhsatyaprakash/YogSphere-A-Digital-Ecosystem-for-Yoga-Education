import type { NextAuthConfig } from "next-auth";

/**
 * Proxy-safe auth config: no DB imports here. The Credentials provider
 * (which needs mongoose) is added in auth.ts.
 */
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "student";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as "student" | "admin") ?? "student";
        session.user.sid = token.sid as string | undefined;
      }
      return session;
    },
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      if (pathname.startsWith("/admin")) {
        // Logged-in non-admins are let through here and redirected to /app
        // by the admin layout (nicer UX than the login page).
        return !!auth;
      }
      if (pathname.startsWith("/app")) return !!auth;
      return true;
    },
  },
} satisfies NextAuthConfig;
