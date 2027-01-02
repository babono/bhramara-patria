import sharp from "sharp";
import { AWARDEE_TAG, notionRequest, photoOf, queryDatabaseAll, type NotionPage } from "@/lib/notion";
import { isId } from "@/lib/story-format";

const plain = (id?: string) => id?.replace(/-/g, "").toLowerCase();

/** Twice the widest card, so photos stay sharp on phones and laptops. */
const WIDTH = 640;

async function download(page: NotionPage | undefined): Promise<ArrayBuffer | null> {
  const url = page && photoOf(page);
  if (!url) return null;
  try {
    const res = await fetch(url, { cache: "no-store" });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null; // A dropped connection; the caller tries once more.
  }
}

/** One awardee's photo, resized for the web. Only answers for rows of the awardee table. */
export async function readAwardeePhoto(pageId: string): Promise<Buffer | null> {
  const database = process.env.NOTION_AWARDEES_DB_ID;
  if (!process.env.NOTION_TOKEN || !database || !isId(pageId)) return null;
  // The cached list answers a screenful of photos without asking Notion for each one.
  const rows = await queryDatabaseAll(database, { tag: AWARDEE_TAG });
  const row = rows.find((r) => plain(r.id) === plain(pageId));
  if (!row) return null;
  // That fails when its link has expired, so then ask for a new one.
  const photo = (await download(row)) ?? (await download(await notionRequest<NotionPage>(`pages/${row.id}`)));
  if (!photo) return null;
  return sharp(photo).rotate().resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
}
