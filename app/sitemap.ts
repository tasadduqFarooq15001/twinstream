import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";
import { load, locales } from "@/lib/i18n";
import { listPosts } from "@/lib/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { site } = await load(Promise.resolve({ lang: "en" }));
  const paths = ["", "/work", "/pricing", "/about", "/contact", "/privacy", "/services/video", "/services/software",
    ...(site.testimonials.length ? ["/testimonials"] : []), ...(site.terms.length ? ["/terms"] : []), ...(site.hasPosts ? ["/blog"] : []),
    ...site.services.map((s) => `/services/${s.slug}`), ...site.projects.map((p) => `/work/${p.slug}`), ...(await listPosts("en")).map((p) => `/blog/${p.slug}`)];
  const abs = (u: string) => (u.startsWith("http") ? u : siteUrl + u);
  const films = new Map(site.projects.filter((p) => p.video && p.poster).map((p) => [`/work/${p.slug}`, p]));
  const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const videos = (path: string, lang: string) => { const p = lang === "en" && films.get(path); return p ? { videos: [{ title: xml(p.title), description: xml(p.text), thumbnail_loc: xml(abs(p.poster)), content_loc: xml(abs(p.video!)), ...(p.seconds && { duration: Math.round(p.seconds) }) }] } : {}; };
  return paths.flatMap((p) => locales.map((l) => ({
    ...videos(p, l),
    url: `${siteUrl}/${l}${p}`,
    alternates: { languages: Object.fromEntries(locales.map((k) => [k, `${siteUrl}/${k}${p}`])) },
  })));
}