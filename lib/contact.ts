import "server-only";
import { notionRequest } from "@/lib/notion";

export type ContactInput = { nama: string; email: string; subjek: string; pesan: string; situs: string };

/** A problem the sender can fix; its message is shown in the form. */
export class ContactError extends Error {}

const clean = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Notion takes at most 2000 characters per piece of text. */
const richText = (content: string) =>
  (content.match(/[\s\S]{1,2000}/g) ?? []).map((piece) => ({ type: "text", text: { content: piece } }));

/** Saves a message from the contact page as a row in the Contact database. */
export async function saveMessage(input: ContactInput): Promise<void> {
  // Visitors never see this field, so only bots fill it in. They get no hint.
  if (clean(input.situs)) return;
  const nama = clean(input.nama);
  const email = clean(input.email);
  const subjek = clean(input.subjek);
  const pesan = clean(input.pesan);
  if (!nama || !pesan) throw new ContactError("Isi nama dan pesan Anda dulu.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ContactError("Periksa lagi alamat email Anda.");
  if (nama.length > 120 || email.length > 200 || subjek.length > 200 || pesan.length > 5000) {
    throw new ContactError("Pesan Anda terlalu panjang. Maksimal 5.000 karakter.");
  }
  const database = process.env.NOTION_CONTACT_DB_ID;
  if (!process.env.NOTION_TOKEN || !database) throw new Error("NOTION_CONTACT_DB_ID is not set");
  await notionRequest("pages", {
    method: "POST",
    body: {
      parent: { database_id: database },
      properties: {
        Name: { title: richText(nama) },
        Email: { email },
        Subjek: { rich_text: richText(subjek) },
        Pesan: { rich_text: richText(pesan) },
      },
    },
  });
}
