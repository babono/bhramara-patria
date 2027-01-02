import { unstable_cache } from "next/cache";
import sharp from "sharp";
import { notionRequest, photoOf, type NotionPage } from "@/lib/notion";
import { isId } from "@/lib/story-format";

const plain = (id?: string) => id?.replace(/-/g, "").toLowerCase();

/** Twice the widest card, so photos stay sharp on phones and laptops. */
const WIDTH = 640;

async function download(page: NotionPage): Promise<ArrayBuffer | null> {
  const url = photoOf(page);
  if (!url) return null;
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`Photo download failed (${res.status})`);
      return await res.arrayBuffer();
    } catch (err) {
      if (attempt > 0) throw err; // A dropped connection gets one more try.
    }
  }
}

async function preparePhoto(pageId: string): Promise<string | null> {
  const database = process.env.NOTION_AWARDEES_DB_ID;
  // Read only this row: going through the whole list for every photo runs into Notion's rate limit.
  const page = await notionRequest<NotionPage>(`pages/${pageId}`);
  if (!database || page.archived || page.in_trash || plain(page.parent?.database_id) !== plain(database)) return null;
  const photo = await download(page);
  if (!photo) return null;
  const webp = await sharp(photo).rotate().resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  return webp.toString("base64");
}

// Kept between visits and deployments, so a full page of photos does not run into
// Notion's rate limit. If Notion refuses the daily refresh, the saved copy stays in use.
const savedPhoto = (pageId: string, version: string) =>
  // A replaced photo has a new version, and so a new entry.
  unstable_cache(() => preparePhoto(pageId), ["awardee-photo", pageId, version], { revalidate: 86400 })();

/** One awardee's photo, resized for the web. Only answers for rows of the awardee table. */
export async function readAwardeePhoto(pageId: string, version: string): Promise<Buffer | null> {
  if (!process.env.NOTION_TOKEN || !isId(pageId) || !/^[0-9a-f]{10}$/.test(version)) return null;
  const photo = await savedPhoto(pageId, version);
  return photo ? Buffer.from(photo, "base64") : null;
}
