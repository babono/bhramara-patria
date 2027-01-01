import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { findMember, type Member } from "@/lib/members";

/** Who is signed in, checked against the awardee list on every request. */
export const getMember = cache(async (): Promise<Member | null> => {
  if (!process.env.AUTH_SECRET) return null;
  const email = (await auth())?.user?.email;
  return email ? findMember(email) : null;
});

/** For pages: sends visitors to the sign-in page and back again. */
export async function requireMember(returnTo: string): Promise<Member> {
  const member = await getMember();
  if (!member) redirect(`/masuk?kembali=${encodeURIComponent(returnTo)}`);
  return member;
}

export async function requireReviewer(returnTo: string): Promise<Member> {
  const member = await requireMember(returnTo);
  if (!member.reviewer) notFound();
  return member;
}

/** Only our own member pages, so a crafted link cannot send people elsewhere. */
export function safeReturn(path: unknown): string {
  return typeof path === "string" && /^\/(tulis|cerita-saya|tinjau)(\/[\w-]+)?(\?id=[\w-]+)?$/.test(path) ? path : "/cerita-saya";
}
