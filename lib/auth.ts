import "server-only";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { findMember } from "@/lib/members";

export const loginReady = Boolean(process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google({ authorization: { params: { prompt: "select_account", scope: "openid email" } } })],
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/masuk", error: "/masuk" },
  callbacks: {
    async signIn({ profile }) {
      if (!profile?.email || profile.email_verified !== true) return false;
      return (await findMember(profile.email)) !== null;
    },
  },
});
