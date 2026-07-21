import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "student" | "admin";
      sid?: string;
    } & DefaultSession["user"];
  }

  interface User {
    id?: string;
    role?: "student" | "admin";
    sid?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "student" | "admin";
    sid?: string;
  }
}
