import { readAwardeePhoto } from "@/lib/awardee-photo";

/** Serves awardee photos, since the links Notion hands out stop working after an hour. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const photo = await readAwardeePhoto(id).catch((err) => {
    console.warn("[foto]", err);
    return null;
  });
  if (!photo) return new Response("Tidak ditemukan", { status: 404, headers: { "Cache-Control": "no-store" } });
  return new Response(new Uint8Array(photo), {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      // A replaced photo gets a new address, so this only delays removals, by a day at most.
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
