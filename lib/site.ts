import { cache } from "react";
import { draftMode } from "next/headers";
import type { Dict } from "@/content/en";
import { projects, services, settings } from "@/content/site";
import type { Media } from "@/payload-types";
import { hasDb } from "./db";
import { embedOf } from "./embed";
import { homeSections, type Project, type Site } from "./types";

/** Content from the files in /content, used until there is a database. */
function fileSite(t: Dict): Site {
  return {
    services: services.map((s) => ({ ...s, ...t.services[s.slug] })),
    projects: projects.map((p) => ({ ...p, ...t.projects[p.slug] })),
    testimonials: [],
    faqs: t.service.faqs,
    team: [],
    settings,
    sections: [...homeSections],
    terms: [],
    hasPosts: false,
  };
}

const split = (v: string | null | undefined, by: RegExp = /\n/) => (v ?? "").split(by).map((x) => x.trim()).filter(Boolean);
const paras = (v: string | null | undefined) => split(v, /\n\s*\n/);
const or = <T,>(list: T[], fallback: T[]) => (list.length ? list : fallback);
const file = (m: number | Media | null | undefined) => (m && typeof m === "object" ? m : undefined);
const url = (m: number | Media | null | undefined) => file(m)?.url ?? undefined;
const slugOf = (m: unknown) => (m && typeof m === "object" ? (m as { slug: string }).slug : undefined);
const seoOf = (s: { title?: string | null; description?: string | null } | null | undefined) => ({ title: s?.title || undefined, description: s?.description || undefined });

export const cms = cache(async () => {
  const [{ getPayload }, { default: config }] = await Promise.all([import("payload"), import("@payload-config")]);
  return getPayload({ config });
});
/** Drafts are visible only after /api/preview has checked who is asking. */
export const isDraft = async () => hasDb && (await draftMode()).isEnabled;

/** Pages to build in advance. */
export async function slugs(collection: "services" | "projects" | "posts"): Promise<{ slug: string }[]> {
  if (!hasDb) return collection === "posts" ? [] : (collection === "services" ? services : projects).map(({ slug }) => ({ slug }));
  const { docs } = await (await cms()).find({ collection, depth: 0, pagination: false, where: { _status: { equals: "published" } }, select: { slug: true } });
  return docs.map(({ slug }) => ({ slug }));
}

export const getSite = cache(async (lang: string, t: Dict): Promise<{ t: Dict; site: Site }> => {
  if (!hasDb) return { t, site: fileSite(t) };
  const payload = await cms(), draft = await isDraft(), locale = lang as "en" | "ur" | "ar";
  const live = draft ? {} : { where: { _status: { equals: "published" as const } } };
  const list = { locale, draft, depth: 1, pagination: false, sort: "order", ...live } as const;
  const [sv, pr, te, po, home, pages, set] = await Promise.all([
    payload.find({ collection: "services", ...list }),
    payload.find({ collection: "projects", ...list }),
    payload.find({ collection: "testimonials", ...list }),
    payload.count({ collection: "posts", ...live }),
    payload.findGlobal({ slug: "home", locale }),
    payload.findGlobal({ slug: "pages", locale, depth: 1 }),
    payload.findGlobal({ slug: "settings", locale }),
  ]);
  // Payload answers in English where a translation is missing. A Urdu or Arabic page is better without that text.
  const own = (v: string | null | undefined) => (v && (lang === "en" || /[\u0600-\u06ff]/.test(v)) ? v : undefined);
  const ownSeo = (v: Parameters<typeof seoOf>[0]) => { const { title, description } = seoOf(v); return { title: own(title), description: own(description) }; };
  const site: Site = {
    services: sv.docs.map((s) => ({ slug: s.slug, path: s.path, from: s.from, name: s.name, short: s.short, who: s.who, problem: s.problem, gets: split(s.gets), answer: own(s.answer), faqs: (s.faqs ?? []).filter((f) => own(f.q)).map(({ q, a }) => ({ q, a })), example: [s.example?.start, s.example?.work, s.example?.end].filter((x): x is string => !!x), seo: ownSeo(s.seo) })),
    // checked again here, so unconfirmed client work can never reach the site
    projects: pr.docs.filter((p) => draft || p.label !== "client" || (p.madeByUs && p.permission)).map((p): Project => ({
      slug: p.slug, service: slugOf(p.service) ?? "", kind: p.kind, title: p.title, text: p.text, ratio: p.ratio, label: p.label,
      poster: url(p.poster) ?? "", posterAlt: file(p.poster)?.alt ?? "", video: url(p.video), embed: (p.videoLink && embedOf(p.videoLink)) || undefined, captions: url(p.captions),
      sound: !!p.sound, before: url(p.before), industry: p.industry ?? undefined, client: p.confidential ? undefined : p.client ?? undefined, confidential: !!p.confidential,
      role: p.role ?? undefined, decisions: split(p.decisions), transcript: paras(p.transcript), seconds: p.seconds ?? undefined, shownSince: p.shownSince ?? undefined, teaser: url(p.teaser),
      clips: p.clips?.flatMap((c) => { const video = url(c.video), poster = url(c.poster); return video && poster ? [{ title: c.title, video, poster }] : []; }),
      problem: p.problem ?? undefined, solution: p.solution ?? undefined, features: split(p.features), stack: p.stack ?? undefined, live: p.live ?? undefined,
      metrics: p.metrics?.map(({ value, label }) => ({ value, label })),
      shots: p.shots?.map(file).filter((m): m is Media => !!m?.url).map((m) => ({ url: m.url!, alt: m.alt, width: m.width ?? 1600, height: m.height ?? 1000 })),
      seo: ownSeo(p.seo),
    })),
    // checked again here, so a missing permission can never reach the site
    testimonials: te.docs.filter((x) => x.permission || draft).map((x) => ({
      id: String(x.id), quote: x.quote, client: x.client, role: x.role ?? undefined, company: x.company ?? undefined, country: x.country ?? undefined,
      video: url(x.video), embed: (x.videoLink && embedOf(x.videoLink)) || undefined, poster: url(x.poster), captions: url(x.captions), transcript: x.transcript ?? undefined,
      service: slugOf(x.service), project: slugOf(x.project), featured: !!x.featured,
    })),
    faqs: or((pages.faqs ?? []).map(({ q, a }) => ({ q, a })), t.service.faqs),
    team: (pages.team ?? []).map((m) => ({ name: m.name, role: m.role, photo: url(m.photo), bio: own(m.bio), link: m.link ?? undefined })),
    settings: {
      email: set.email ?? "", whatsapp: (set.whatsapp ?? "").replace(/\D/g, ""), calendar: set.calendar ?? "", tawk: set.tawk ?? "", ga: set.ga ?? "", plausible: set.plausible ?? "", google: set.google ?? "", bing: set.bing ?? "",
      profiles: (set.profiles ?? []).flatMap((p) => (p.show && p.url ? [{ name: p.name, url: p.url, line: p.line ?? "", checked: p.checked ?? undefined }] : [])),
      social: (set.social ?? []).flatMap((s) => (s.url ? [{ name: s.name, url: s.url }] : [])),
    },
    sections: home.sections?.length ? [...new Set(home.sections.filter((s) => s.show).map((s) => s.section))] : [...homeSections],
    terms: paras(pages.terms),
    hasPosts: po.totalDocs > 0,
  };
  return {
    site,
    t: {
      ...t,
      meta: { title: home.seo?.title || t.meta.title, description: home.seo?.description || t.meta.description },
      hero: { ...t.hero, one: or(split(home.headline), t.hero.one), two: or(split(home.headline2), t.hero.two), sub: home.sub || t.hero.sub },
      about: { ...t.about, title: pages.aboutTitle || t.about.title, body: or(paras(pages.aboutBody), t.about.body) },
      privacy: { ...t.privacy, body: or(paras(pages.privacy), t.privacy.body) },
      footer: { ...t.footer, line: set.footerLine || t.footer.line },
    },
  };
});

/** The part of a project that cards need in the browser. */
export const cardOf = (p: Project, site: Site) => ({
  slug: p.slug, title: p.title, kind: p.kind, ratio: p.ratio, label: p.label, poster: p.poster, posterAlt: p.posterAlt, video: p.teaser ?? (p.video?.startsWith("/media/") ? p.video : undefined), industry: p.industry,
  serviceName: site.services.find((s) => s.slug === p.service)?.name ?? "",
});
