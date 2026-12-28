import sharp from "sharp";
import { load } from "@/lib/i18n";

/** The 1200x630 picture shown when a project is shared: its poster on a dark, blurred copy of itself. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug.replace(/\.jpg$/, "");
  const { site } = await load(Promise.resolve({ lang: "en" }));
  const poster = site.projects.find((p) => p.slug === slug)?.poster;
  const file = poster && (await fetch(new URL(poster, req.url)).catch(() => null));
  if (!file || !file.ok) return new Response("Not found", { status: 404 });
  const src = Buffer.from(await file.arrayBuffer());
  const back = await sharp(src).resize(1200, 630, { fit: "cover" }).blur(40).modulate({ brightness: 0.35 }).toBuffer();
  const front = await sharp(src).resize(1120, 590, { fit: "inside" }).toBuffer();
  const jpg = await sharp(back).composite([{ input: front }]).jpeg({ quality: 82 }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
