import type { NotionBlock } from "@/lib/notion";

// Converts between the editor's document and Notion blocks. The document comes
// from the browser, so only the shapes listed here get through.

export const STORY_CATEGORIES = ["Refleksi", "Tips Beasiswa", "Pengabdian", "Studi", "Komunitas", "Budaya"] as const;
export const MAX_IMAGES = 8;
export const MAX_TITLE = 120;
export const MAX_EXCERPT = 220;
const MAX_BLOCKS = 400;

/** An error whose message is safe and useful to show to the writer. */
export class StoryError extends Error {}

export type DocNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type?: string; attrs?: Record<string, unknown> }[];
  content?: DocNode[];
};

type RichItem = {
  type: "text";
  text: { content: string; link?: { url: string } };
  annotations?: { bold?: boolean; italic?: boolean };
};
/** Either freshly uploaded, or already in the version being revised. */
export type ImageRef = { uploadId: string } | { blockId: string };
export type StoryBlock = { rich: RichItem[]; type: string } | { type: "image"; ref: ImageRef; caption: string };

export const isId = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}-?([0-9a-f]{4}-?){3}[0-9a-f]{12}$/i.test(value);

function safeLink(href: unknown): string | undefined {
  if (typeof href !== "string" || href.length > 2000) return undefined;
  try {
    return ["http:", "https:", "mailto:"].includes(new URL(href).protocol) ? href : undefined;
  } catch {
    return undefined;
  }
}

const children = (node: DocNode | undefined): DocNode[] =>
  Array.isArray(node?.content) ? node.content.filter((n) => n && typeof n === "object") : [];

function inline(nodes: DocNode[]): RichItem[] {
  const out: RichItem[] = [];
  for (const node of nodes) {
    const content = node.type === "hardBreak" ? "\n" : node.type === "text" && typeof node.text === "string" ? node.text : "";
    if (!content) continue;
    const marks = Array.isArray(node.marks) ? node.marks : [];
    const url = safeLink(marks.find((m) => m?.type === "link")?.attrs?.href);
    const annotations = { bold: marks.some((m) => m?.type === "bold"), italic: marks.some((m) => m?.type === "italic") };
    // Notion accepts at most 2,000 characters per piece of text.
    for (let i = 0; i < content.length; i += 2000) {
      out.push({ type: "text", text: { content: content.slice(i, i + 2000), ...(url ? { link: { url } } : {}) }, annotations });
    }
  }
  if (out.length > 100) throw new StoryError("Ada paragraf yang terlalu panjang. Coba pecah menjadi beberapa paragraf.");
  return out;
}

const plain = (rich: RichItem[]) => rich.map((r) => r.text.content).join("");

export function docToBlocks(doc: unknown): { blocks: StoryBlock[]; words: number } {
  const blocks: StoryBlock[] = [];
  let words = 0;
  let images = 0;
  const add = (type: string, nodes: DocNode[]) => {
    const rich = inline(nodes);
    const written = plain(rich).trim();
    if (!written) return;
    words += written.split(/\s+/).length;
    blocks.push({ type, rich });
  };

  for (const node of children(doc as DocNode)) {
    switch (node.type) {
      case "paragraph":
        add("paragraph", children(node));
        break;
      case "heading":
        add(node.attrs?.level === 2 ? "heading_1" : "heading_2", children(node));
        break;
      case "bulletList":
      case "orderedList":
        for (const item of children(node)) {
          add(node.type === "bulletList" ? "bulleted_list_item" : "numbered_list_item", children(item).flatMap(children));
        }
        break;
      case "blockquote":
        add("quote", children(node).flatMap((p, i) => [...(i ? [{ type: "hardBreak" }] : []), ...children(p)]));
        break;
      case "image": {
        const { uploadId, blockId, alt } = node.attrs ?? {};
        const ref = isId(uploadId) ? { uploadId } : isId(blockId) ? { blockId } : null;
        if (!ref) throw new StoryError("Ada gambar yang belum terunggah. Hapus lalu tambahkan lagi gambarnya.");
        if (++images > MAX_IMAGES) throw new StoryError(`Maksimal ${MAX_IMAGES} gambar per cerita.`);
        blocks.push({ type: "image", ref, caption: typeof alt === "string" ? alt.trim().slice(0, 300) : "" });
        break;
      }
    }
  }
  if (blocks.length > MAX_BLOCKS) throw new StoryError("Ceritanya terlalu panjang. Coba bagi menjadi dua cerita.");
  return { blocks, words };
}

type NotionRich = { plain_text: string; href?: string | null; annotations?: { bold?: boolean; italic?: boolean } };

function toInline(rich: NotionRich[]): DocNode[] {
  return rich.flatMap((r) => {
    const marks = [
      ...(r.annotations?.bold ? [{ type: "bold" }] : []),
      ...(r.annotations?.italic ? [{ type: "italic" }] : []),
      ...(safeLink(r.href) ? [{ type: "link", attrs: { href: r.href } }] : []),
    ];
    return r.plain_text.split("\n").flatMap((line, i): DocNode[] => [
      ...(i ? [{ type: "hardBreak" }] : []),
      ...(line ? [{ type: "text", text: line, ...(marks.length ? { marks } : {}) }] : []),
    ]);
  });
}

/** Opens a saved story in the editor again. */
export function blocksToDoc(blocks: NotionBlock[]): DocNode {
  const content: DocNode[] = [];
  for (const block of blocks) {
    const data = (block[block.type] ?? {}) as { rich_text?: NotionRich[]; caption?: NotionRich[] };
    const text = toInline(data.rich_text ?? []);
    const paragraph: DocNode = { type: "paragraph", content: text };
    switch (block.type) {
      case "heading_1":
      case "heading_2":
      case "heading_3":
        content.push({ type: "heading", attrs: { level: block.type === "heading_1" ? 2 : 3 }, content: text });
        break;
      case "bulleted_list_item":
      case "numbered_list_item": {
        const type = block.type === "bulleted_list_item" ? "bulletList" : "orderedList";
        const last = content.at(-1);
        const item: DocNode = { type: "listItem", content: [paragraph] };
        if (last?.type === type) last.content!.push(item);
        else content.push({ type, content: [item] });
        break;
      }
      case "quote":
        content.push({ type: "blockquote", content: [paragraph] });
        break;
      case "image":
        content.push({
          type: "image",
          attrs: { src: `/api/gambar/${block.id}`, blockId: block.id, alt: (data.caption ?? []).map((c) => c.plain_text).join("") },
        });
        break;
      default:
        if (text.length) content.push(paragraph);
    }
  }
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}
