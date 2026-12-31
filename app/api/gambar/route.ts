import { uploadToNotion } from "@/lib/notion";
import { getMember } from "@/lib/session";
import { blogReady, MAX_IMAGE_BYTES } from "@/lib/stories";

/** Trusts the file's first bytes, not the type the browser claims. */
function imageType(bytes: Uint8Array): string | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return "image/png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return fail(403, "Permintaan ditolak.");
  if (!(await getMember())) return fail(401, "Sesi berakhir. Masuk lagi, drafmu tetap tersimpan.");
  if (!blogReady()) return fail(503, "Blog belum terhubung ke Notion.");
  if (Number(req.headers.get("content-length") ?? Infinity) > MAX_IMAGE_BYTES) return fail(413, "Gambarnya terlalu besar.");

  const bytes = await req.arrayBuffer();
  const type = bytes.byteLength <= MAX_IMAGE_BYTES ? imageType(new Uint8Array(bytes)) : null;
  if (!type) return fail(415, "Pakai gambar JPG, PNG, atau WebP.");
  try {
    return Response.json({ id: await uploadToNotion(bytes, type) });
  } catch (err) {
    console.error("[gambar]", err);
    return fail(502, "Gambar gagal diunggah. Coba lagi sebentar.");
  }
}
