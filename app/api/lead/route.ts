import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { ar } from "@/content/ar";
import { en } from "@/content/en";
import { ur } from "@/content/ur";
import { channelOf } from "@/lib/channel";
import { hasDb } from "@/lib/db";
import { cms } from "@/lib/site";

const Lead = z.object({
  path: z.enum(["video", "software"]),
  service: z.string().regex(/^[a-z0-9-]{1,80}$/),
  budget: z.string().regex(/^[0-4]$/),
  timeline: z.string().regex(/^[0-3]$/),
  name: z.string().trim().min(1).max(300),
  email: z.string().trim().toLowerCase().email().max(300),
  details: z.string().trim().min(10).max(4000),
  link: z.union([z.literal(""), z.string().trim().url().max(300).regex(/^https?:\/\//)]),
  website: z.string().max(300),
  lang: z.enum(["en", "ur", "ar"]),
  source: z.string().max(500),
  landing: z.string().max(300),
  campaign: z.string().max(500),
});
type Lead = z.infer<typeof Lead>;

const WINDOW = 600_000;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, recent);
  return recent.length > 5;
}

const { RESEND_API_KEY: key, LEADS_TO: to, LEADS_FROM: from } = process.env;
const canMail = !!(key && to && from);
async function mail(body: Record<string, unknown>) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `TwinStream <${from}>`, ...body }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!r?.ok) console.error("Lead email failed", r?.status ?? "no answer");
  return !!r?.ok;
}
const mailTeam = (l: Lead) => mail({
  to: [to], reply_to: l.email, subject: `New project: ${l.service}`,
  text: [
    `Name: ${l.name}`, `Email: ${l.email}`, `Side: ${l.path}`, `Service: ${l.service}`, `Budget: ${en.contact.budgets[+l.budget]}`, `Timeline: ${en.contact.timelines[+l.timeline]}`,
    `Link: ${l.link || "none"}`, `Language: ${l.lang}`, `Came from: ${l.source || "direct"}`, `First page: ${l.landing || "unknown"}`, `Campaign: ${l.campaign || "none"}`, "", l.details,
  ].join("\n"),
});
// Repeats nothing the sender typed, so the form cannot be used to send someone else a message.
const mailClient = (l: Lead) => { const m = { en, ur, ar }[l.lang].mail; return mail({ to: [l.email], reply_to: to, subject: m.subject, text: m.body }); };

export async function POST(req: Request) {
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local")) return Response.json({ ok: false }, { status: 429 });
  const parsed = Lead.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });
  const l = parsed.data;
  if (l.website) return Response.json({ ok: true }); // hidden field: only bots fill it

  if (hasDb) {
    try {
      const payload = await cms();
      // shared by every server, unlike the count above
      const recent = await payload.count({ collection: "leads", where: { email: { equals: l.email }, createdAt: { greater_than: new Date(Date.now() - WINDOW).toISOString() } } });
      if (recent.totalDocs >= 3) return Response.json({ ok: false }, { status: 429 });
      const saved = await payload.create({
        collection: "leads",
        data: { status: "new", name: l.name, email: l.email, path: l.path, service: l.service, budget: en.contact.budgets[+l.budget], timeline: en.contact.timelines[+l.timeline], details: l.details, link: l.link, lang: l.lang, channel: channelOf(l.source, l.campaign, new URL(req.url).hostname), source: l.source, landing: l.landing, campaign: l.campaign },
      });
      if (canMail) {
        const [team] = await Promise.all([mailTeam(l), mailClient(l)]);
        if (team) await payload.update({ collection: "leads", id: saved.id, data: { emailed: true } }).catch(() => {});
      }
      return Response.json({ ok: true });
    } catch (e) {
      console.error("Lead was not saved", e); // email below is the second chance
    }
  }
  if (canMail) {
    if (!(await mailTeam(l))) return Response.json({ ok: false }, { status: 502 });
    await mailClient(l);
    return Response.json({ ok: true });
  }
  if (process.env.NODE_ENV === "development" && !hasDb) {
    const dir = join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(join(dir, "leads.jsonl"), JSON.stringify({ at: new Date().toISOString(), ...l }) + "\n");
    return Response.json({ ok: true });
  }
  // Never tell a visitor their message arrived when it has nowhere to go.
  console.error("Lead had nowhere to go: set DATABASE_URL, or RESEND_API_KEY with LEADS_TO and LEADS_FROM");
  return Response.json({ ok: false }, { status: 503 });
}
