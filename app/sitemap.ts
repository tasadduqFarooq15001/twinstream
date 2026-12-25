import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";
import { load, locales } from "@/lib/i18n";
import { listPosts } from "@/lib/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { site } = await load(Promise.resolve({ lang: "en" }));
  const paths = ["", "/work", "/pricing", "/about", "/contact", "/privacy", "/services/video", "/services/software",
    ...(site.testimonials.length ? ["/testimonials"] : []), ...(site.terms.length ? ["/terms"] : []), ...(site.hasPosts ? ["/blog"] : []),
    ...site.services.map((s) => `/services/${s.slug}`), ...site.projects.map((p) => `/work/${p.slug}`), ...(await listPosts("en")).map((p) => `/blog/${p.slug}`)];
  return paths.flatMap((p) => locales.map((l) => ({
    url: `${siteUrl}/${l}${p}`,
    alternates: { languages: Object.fromEntries(locales.map((k) => [k, `${siteUrl}/${k}${p}`])) },
  })));
}