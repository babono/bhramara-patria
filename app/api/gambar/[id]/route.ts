import { getMember } from "@/lib/session";
import { blogReady, readImage } from "@/lib/stories";

/** Serves story images, since the links Notion hands out stop working after an hour. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const image = blogReady() ? await readImage(id, getMember).catch(() => null) : null;
  if (!image) return new Response("Tidak ditemukan", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(image.file.body, {
    headers: {
      "Content-Type": image.file.headers.get("content-type")!,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": image.published ? "public, max-age=3600, s-maxage=86400" : "private, no-store",
    },
  });
}
