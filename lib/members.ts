import "server-only";
import { AWARDEE_TAG, NotionError, notionRequest, prop, queryDatabaseAll, text, titleOf, type NotionPage } from "@/lib/notion";

/** A signed-in awardee. Never includes the email address. */
export type Member = { id: string; name: string; university: string; reviewer: boolean };

/** Gmail ignores dots and anything after "+", so the Notion list may spell an address differently. */
export function normalizeEmail(email: string): string {
  const [name = "", domain = ""] = email.trim().toLowerCase().split("@");
  if (domain !== "gmail.com" && domain !== "googlemail.com") return `${name}@${domain}`;
  return `${name.split("+")[0].replaceAll(".", "")}@gmail.com`;
}

const emailOf = (page: NotionPage) => normalizeEmail(text(prop(page, "Email")));

async function readRow(id: string): Promise<NotionPage | null> {
  try {
    const page = await notionRequest<NotionPage>(`pages/${id}`);
    return page.archived || page.in_trash ? null : page;
  } catch (err) {
    if (err instanceof NotionError && err.status === 404) return null;
    throw err;
  }
}

/**
 * The cached list only locates the row. The row itself is then read live, so
 * removing someone, or their reviewer role, in Notion takes effect at once.
 * If the cached list is out of date, the live list decides.
 */
export async function findMember(email: string): Promise<Member | null> {
  const dbId = process.env.NOTION_AWARDEES_DB_ID;
  if (!process.env.NOTION_TOKEN || !dbId) return null;
  const wanted = normalizeEmail(email);
  if (wanted.startsWith("@") || wanted.endsWith("@")) return null;

  for (const tag of [AWARDEE_TAG, undefined]) {
    const row = (await queryDatabaseAll(dbId, { tag })).find((page) => emailOf(page) === wanted);
    const page = row && (await readRow(row.id));
    if (!page || emailOf(page) !== wanted) continue;
    return {
      id: page.id,
      name: titleOf(page),
      university: text(prop(page, "University", "Universitas", "Kampus", "Universitas Tujuan Studi")),
      reviewer: text(prop(page, "Peran Situs")) === "Reviewer",
    };
  }
  return null;
}
