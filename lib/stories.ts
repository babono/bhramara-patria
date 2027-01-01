import "server-only";
import { randomBytes } from "node:crypto";
import {
  NotionError, notionRequest, prop, queryDatabaseAll, readPageBlocks, slugify, text, titleOf, uploadToNotion,
  type NotionBlock, type NotionPage,
} from "@/lib/notion";
import type { Member } from "@/lib/members";
import { docToBlocks, isId, MAX_EXCERPT, MAX_TITLE, STORY_CATEGORIES, StoryError, type StoryBlock } from "@/lib/story-format";

// Every read or write of an unpublished story goes through here, and each
// function checks for itself what the member may do.

export type StoryStatus = "Menunggu" | "Perlu revisi" | "Terbit";
export type Story = {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  authorInfo: string;
  status: StoryStatus | "";
  note: string;
  slug: string;
  minutes: number;
  created: string;
  notionUrl: string;
  ownerIds: string[];
};
export type StoryInput = { id?: string; title: string; excerpt: string; category: string; doc: unknown };

const MAX_WAITING = 5;
const sameId = (a = "", b = "") => a.replaceAll("-", "") === b.replaceAll("-", "");
const richText = (content: string) => ({ rich_text: content ? [{ type: "text", text: { content: content.slice(0, 2000) } }] : [] });

export const blogReady = () => Boolean(process.env.NOTION_TOKEN && process.env.NOTION_BLOG_DB_ID);
function blogDb(): string {
  const id = process.env.NOTION_BLOG_DB_ID;
  if (!process.env.NOTION_TOKEN || !id) throw new StoryError("Blog belum terhubung ke Notion. Hubungi pengurus angkatan.");
  return id;
}

function toStory(page: NotionPage): Story {
  return {
    id: page.id,
    title: titleOf(page),
    excerpt: text(prop(page, "Ringkasan")),
    category: text(prop(page, "Kategori")),
    author: text(prop(page, "Penulis")),
    authorInfo: text(prop(page, "Kampus")),
    status: text(prop(page, "Status")) as Story["status"],
    note: text(prop(page, "Catatan Reviewer")),
    slug: text(prop(page, "Slug")) || slugify(titleOf(page)),
    minutes: prop(page, "Menit")?.number ?? 1,
    created: page.created_time ?? "",
    notionUrl: page.url ?? "",
    ownerIds: (prop(page, "Awardee")?.relation ?? []).map((r) => r.id),
  };
}

const owns = (member: Member, story: Story) => story.ownerIds.some((id) => sameId(id, member.id));

/** Refuses any page outside the blog database, so ids cannot reach other data. */
async function readStory(id: string): Promise<Story | null> {
  if (!isId(id)) return null;
  try {
    const page = await notionRequest<NotionPage>(`pages/${id}`);
    if (page.archived || page.in_trash || !sameId(page.parent?.database_id, blogDb())) return null;
    return toStory(page);
  } catch (err) {
    if (err instanceof NotionError && (err.status === 404 || err.status === 400)) return null;
    throw err;
  }
}

export async function storyFor(member: Member, id: string): Promise<Story | null> {
  const story = await readStory(id);
  return story && (member.reviewer || owns(member, story)) ? story : null;
}

export async function editableStory(member: Member, id: string): Promise<Story | null> {
  const story = await readStory(id);
  return story && owns(member, story) && story.status !== "Terbit" ? story : null;
}

const newestFirst = (a: Story, b: Story) => b.created.localeCompare(a.created);

export async function storiesBy(member: Member): Promise<Story[]> {
  const pages = await queryDatabaseAll(blogDb(), { filter: { property: "Awardee", relation: { contains: member.id } } });
  // No status yet means the story is still being saved.
  return pages.map(toStory).filter((s) => s.status).sort(newestFirst);
}

export async function waitingStories(member: Member): Promise<Story[]> {
  if (!member.reviewer) return [];
  const pages = await queryDatabaseAll(blogDb(), { filter: { property: "Status", select: { equals: "Menunggu" } } });
  return pages.map(toStory).sort(newestFirst).reverse();
}

const trash = (id: string) => notionRequest(`pages/${id}`, { method: "PATCH", body: { archived: true } });

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

type ImageData = { type?: string; file?: { url: string }; external?: { url: string } };

/** Notion's own links expire after an hour, so the file is always fetched through a new one. */
export async function openImage(block: NotionBlock): Promise<Response> {
  const image = block.image as ImageData | undefined;
  if (image?.type !== "file" || !image.file) throw new StoryError("Gambar tidak ditemukan.");
  const res = await fetch(image.file.url, { cache: "no-store" });
  const type = res.headers.get("content-type")?.split(";")[0] ?? "";
  if (!res.ok || !IMAGE_TYPES.includes(type)) throw new StoryError("Gambar tidak dapat dibuka.");
  return res;
}

async function toNotionBlock(block: StoryBlock, previous: NotionBlock[]) {
  if (!("ref" in block)) return { object: "block", type: block.type, [block.type]: { rich_text: block.rich } };
  const { caption } = richCaption(block.caption);
  let uploadId: string;
  if ("uploadId" in block.ref) uploadId = block.ref.uploadId;
  else {
    const { blockId } = block.ref;
    const source = previous.find((b) => b.type === "image" && sameId(b.id, blockId));
    if (!source) throw new StoryError("Ada gambar lama yang tidak ditemukan. Hapus lalu tambahkan lagi gambarnya.");
    const external = (source.image as ImageData).external;
    if (external) return { object: "block", type: "image", image: { type: "external", external, caption } };
    const file = await openImage(source);
    uploadId = await uploadToNotion(await file.arrayBuffer(), file.headers.get("content-type")!.split(";")[0]);
  }
  return { object: "block", type: "image", image: { type: "file_upload", file_upload: { id: uploadId }, caption } };
}
const richCaption = (caption: string) => ({ caption: richText(caption).rich_text });

/**
 * A revision becomes a new page and the old one goes to Notion's trash. A
 * reviewer can therefore never publish text that changed while they read it.
 */
export async function submitStory(member: Member, input: StoryInput): Promise<void> {
  const db = blogDb();
  const title = String(input.title ?? "").trim();
  const excerpt = String(input.excerpt ?? "").trim();
  const category = STORY_CATEGORIES.find((c) => c === input.category);
  if (title.length < 5 || title.length > MAX_TITLE) throw new StoryError(`Judul perlu 5 sampai ${MAX_TITLE} karakter.`);
  if (excerpt.length < 10 || excerpt.length > MAX_EXCERPT) throw new StoryError(`Ringkasan perlu 10 sampai ${MAX_EXCERPT} karakter.`);
  if (!category) throw new StoryError("Pilih kategori cerita.");
  const { blocks, words } = docToBlocks(input.doc);
  if (!words) throw new StoryError("Isi ceritanya masih kosong.");

  let previous: Story | null = null;
  if (input.id) {
    previous = await editableStory(member, input.id);
    if (!previous) throw new StoryError("Cerita ini sudah terbit atau tidak bisa diubah lagi.");
  } else {
    const waiting = (await storiesBy(member)).filter((s) => s.status === "Menunggu").length;
    if (waiting >= MAX_WAITING) throw new StoryError(`Masih ada ${waiting} ceritamu yang menunggu tinjauan. Tunggu sebentar, ya.`);
  }

  const oldBlocks = previous ? await readPageBlocks(previous.id) : [];
  const body = [];
  for (const block of blocks) body.push(await toNotionBlock(block, oldBlocks));

  const slug = `${slugify(title).slice(0, 60).replace(/-+$/, "") || "cerita"}-${randomBytes(3).toString("hex")}`;
  const page = await notionRequest<NotionPage>("pages", {
    method: "POST",
    body: {
      parent: { database_id: db },
      properties: {
        Judul: { title: [{ type: "text", text: { content: title } }] },
        // Hidden from reviewers until every part has been saved.
        Status: { select: null },
        Kategori: { select: { name: category } },
        Penulis: richText(member.name),
        Kampus: richText(member.university),
        Ringkasan: richText(excerpt),
        Slug: richText(slug),
        Menit: { number: Math.max(1, Math.round(words / 200)) },
        Awardee: { relation: [{ id: member.id }] },
      },
      children: body.slice(0, 100),
    },
  });
  try {
    for (let i = 100; i < body.length; i += 100) {
      await notionRequest(`blocks/${page.id}/children`, { method: "PATCH", body: { children: body.slice(i, i + 100) } });
    }
    if (previous) {
      if (!(await editableStory(member, previous.id))) throw new StoryError("Cerita ini baru saja diterbitkan, jadi tidak bisa diubah lagi.");
      await trash(previous.id);
    }
    await notionRequest(`pages/${page.id}`, { method: "PATCH", body: { properties: { Status: { select: { name: "Menunggu" } } } } });
  } catch (err) {
    // Keep one version: undo the new page and bring the old one back.
    await trash(page.id).catch(() => {});
    if (previous) await notionRequest(`pages/${previous.id}`, { method: "PATCH", body: { archived: false } }).catch(() => {});
    throw err;
  }
}

async function waitingStory(member: Member, id: string): Promise<Story> {
  if (!member.reviewer) throw new StoryError("Hanya reviewer yang bisa melakukan ini.");
  const story = await readStory(id);
  if (story?.status !== "Menunggu") throw new StoryError("Cerita ini sudah ditinjau atau baru saja diperbarui penulisnya. Buka lagi dari daftar.");
  return story;
}

export async function publishStory(member: Member, id: string): Promise<void> {
  const story = await waitingStory(member, id);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
  await notionRequest(`pages/${story.id}`, {
    method: "PATCH",
    body: {
      properties: {
        Status: { select: { name: "Terbit" } },
        Tanggal: { date: { start: today } },
        "Catatan Reviewer": richText(""),
        "Ditinjau Oleh": richText(member.name),
      },
    },
  });
}

export async function requestRevision(member: Member, id: string, note: string): Promise<void> {
  const message = String(note ?? "").trim();
  if (message.length < 5 || message.length > 1000) throw new StoryError("Tulis catatan 5 sampai 1.000 karakter agar penulis tahu apa yang perlu diubah.");
  const story = await waitingStory(member, id);
  await notionRequest(`pages/${story.id}`, {
    method: "PATCH",
    body: {
      properties: {
        Status: { select: { name: "Perlu revisi" } },
        "Catatan Reviewer": richText(message),
        "Ditinjau Oleh": richText(member.name),
      },
    },
  });
}

/** An image block, if this visitor may see it. `member` is null for the public. */
export async function readImage(blockId: string, getMember: () => Promise<Member | null>) {
  if (!isId(blockId)) return null;
  const block = await notionRequest<NotionBlock & { parent?: { page_id?: string } }>(`blocks/${blockId}`);
  if (block.type !== "image" || !block.parent?.page_id) return null;
  const story = await readStory(block.parent.page_id);
  if (!story) return null;
  const published = story.status === "Terbit";
  if (!published) {
    const member = await getMember();
    if (!member || !(member.reviewer || owns(member, story))) return null;
  }
  return { file: await openImage(block), published };
}
