import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  const rule = { allow: ["/", "/api/media/"], disallow: ["/api/", "/admin"] };
  // Named so nobody blocks them by accident. Whether training bots such as GPTBot may read the site is for the owner to decide.
  const search = ["Googlebot", "Bingbot", "OAI-SearchBot", "PerplexityBot", "Claude-SearchBot"];
  return { rules: [{ userAgent: "*", ...rule }, { userAgent: search, ...rule }], sitemap: `${siteUrl}/sitemap.xml` };
}