import type { MetadataRoute } from "next";
import { projects, services, siteUrl, testimonials } from "@/content/site";
import { locales } from "@/lib/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/work", "/pricing", "/about", "/contact", "/privacy", "/services/video", "/services/software",
    ...(testimonials.length ? ["/testimonials"] : []),
    ...services.map((s) => `/services/${s.slug}`), ...projects.map((p) => `/work/${p.slug}`)];
  return paths.flatMap((p) => locales.map((l) => ({
    url: `${siteUrl}/${l}${p}`,
    alternates: { languages: Object.fromEntries(locales.map((k) => [k, `${siteUrl}/${k}${p}`])) },
  })));
}