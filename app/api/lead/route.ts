import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { en } from "@/content/en";
import { services } from "@/content/site";

const Lead = z.object({
  path: z.enum(["video", "software"]),
  service: z.enum(["unsure", ...services.map((s) => s.slug)]),
  budget: z.string().regex(/^[0-4]$/),
  timeline: z.string().regex(/^[0-3]$/),
  name: z.string().trim().min(1).max(300),
  email: z.string().trim().email().max(300),
  details: z.string().trim().min(10).max(4000),
  link: z.union([z.literal(""), z.string().trim().url().max(300).regex(/^https?:\/\//)]),
  website: z.string().max(300),
  lang: z.enum(["en", "ur", "ar"]),
  source: z.string().max(500),
  query: z.string().max(500),
});

// Per-instance limit. Move to a shared store together with the database.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(req: Request) {
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) return Response.json({ ok: false }, { status: 429 });
  const parsed = Lead.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });
  const l = parsed.data;
  if (l.website) return Response.json({ ok: true }); // hidden field: only bots fill it

  const { RESEND_API_KEY: key, LEADS_TO: to, LEADS_FROM: from } = process.env;
  if (key && to && from) {
    const text = [
      `Name: ${l.name}`, `Email: ${l.email}`, `Side: ${l.path}`, `Service: ${l.service}`,
      `Budget: ${en.contact.budgets[+l.budget]}`, `Timeline: ${en.contact.timelines[+l.timeline]}`,
      `Link: ${l.link || "none"}`, `Language: ${l.lang}`, `Came from: ${l.source || "direct"}`, `Campaign: ${l.query || "none"}`, "", l.details,
    ].join("\n");
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: l.email, subject: `New project: ${l.service}`, text }),
    }).catch(() => null);
    if (r?.ok) return Response.json({ ok: true });
    console.error("Lead email failed", r?.status);
    return Response.json({ ok: false }, { status: 502 });
  }
  if (process.env.NODE_ENV === "development") {
    const dir = join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(join(dir, "leads.jsonl"), JSON.stringify({ at: new Date().toISOString(), ...l }) + "\n");
    return Response.json({ ok: true });
  }
  // Never tell a visitor their message arrived when it has nowhere to go.
  console.error("Lead delivery is not configured: set RESEND_API_KEY, LEADS_TO and LEADS_FROM");
  return Response.json({ ok: false }, { status: 503 });
}
