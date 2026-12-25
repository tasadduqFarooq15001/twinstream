import { cache } from "react";
import type { Media } from "@/payload-types";
import { hasDb } from "./db";
import { cms, isDraft } from "./site";

export const listPosts = cache(async (lang: string) => {
  if (!hasDb) return [];
  const draft = await isDraft();
  const { docs } = await (await cms()).find({ collection: "posts", locale: lang as "en", draft, depth: 1, pagination: false, sort: "-publishedAt", ...(!draft && { where: { _status: { equals: "published" as const } } }) });
  return docs.map((p) => {
    const c = p.cover && typeof p.cover === "object" ? (p.cover as Media) : null;
    return {
      slug: p.slug, title: p.title, excerpt: p.excerpt, body: p.body, date: p.publishedAt, updated: p.updatedAt,
      day: new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, { dateStyle: "long", timeZone: "UTC" }).format(new Date(p.publishedAt)),
      cover: c?.url ? { url: c.url, alt: c.alt, width: c.width ?? 1600, height: c.height ?? 900 } : null,
      seo: { title: p.seo?.title || undefined, description: p.seo?.description || undefined },
    };
  });
});
