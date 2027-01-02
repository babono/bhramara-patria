"use server";

import { updateTag } from "next/cache";
import { signIn, signOut } from "@/lib/auth";
import { ContactError, saveMessage, type ContactInput } from "@/lib/contact";
import { BLOG_TAG } from "@/lib/notion";
import { getMember, safeReturn } from "@/lib/session";
import { publishStory, requestRevision, submitStory, type StoryInput } from "@/lib/stories";
import { StoryError } from "@/lib/story-format";
import type { Member } from "@/lib/members";

export type ActionResult = { ok: true } | { ok: false; error: string };

async function asMember(run: (member: Member) => Promise<void>): Promise<ActionResult> {
  try {
    const member = await getMember();
    if (!member) return { ok: false, error: "Sesi berakhir. Masuk lagi, drafmu tetap tersimpan." };
    await run(member);
    return { ok: true };
  } catch (err) {
    if (err instanceof StoryError) return { ok: false, error: err.message };
    console.error("[cerita]", err);
    return { ok: false, error: "Notion sedang tidak bisa dihubungi. Coba lagi sebentar." };
  }
}

export async function submitStoryAction(input: StoryInput) {
  return asMember((member) => submitStory(member, input));
}

export async function publishAction(id: string) {
  return asMember(async (member) => {
    await publishStory(member, id);
    updateTag(BLOG_TAG);
  });
}

export async function requestRevisionAction(id: string, note: string) {
  return asMember((member) => requestRevision(member, id, note));
}

/** Open to everyone: the contact form needs no login. */
export async function sendMessageAction(input: ContactInput): Promise<ActionResult> {
  try {
    await saveMessage(input);
    return { ok: true };
  } catch (err) {
    if (err instanceof ContactError) return { ok: false, error: err.message };
    console.error("[kontak]", err);
    return { ok: false, error: "Pesan belum terkirim. Coba lagi sebentar, atau tulis ke bhramarapatria.pk236@gmail.com." };
  }
}

export async function signInAction(form: FormData) {
  await signIn("google", { redirectTo: safeReturn(form.get("kembali")) });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/blog" });
}
