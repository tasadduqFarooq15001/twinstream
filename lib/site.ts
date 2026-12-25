import { cache } from "react";
import type { Dict } from "@/content/en";
import { projects, services, settings } from "@/content/site";
import { homeSections, type Project, type Site } from "./types";

/** Content from the files in /content. */
export function fileSite(t: Dict): Site {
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

export const getSite = cache(async (_lang: string, t: Dict): Promise<{ t: Dict; site: Site }> => ({ t, site: fileSite(t) }));

/** The part of a project that cards need in the browser. */
export const cardOf = (p: Project, site: Site) => ({
  slug: p.slug, title: p.title, kind: p.kind, ratio: p.ratio, label: p.label, poster: p.poster, posterAlt: p.posterAlt, video: p.video, industry: p.industry,
  serviceName: site.services.find((s) => s.slug === p.service)?.name ?? "",
});
