import path from "node:path";
import { getPayload } from "payload";
import config from "../payload.config";
import { ar } from "../content/ar";
import { en } from "../content/en";
import { projects, services } from "../content/site";
import { ur } from "../content/ur";
import { homeSections } from "../lib/types";

// Copies the starting content into an empty CMS. It never touches a CMS that already has services.
const payload = await getPayload({ config });
if ((await payload.count({ collection: "services" })).totalDocs) {
  payload.logger.info("The CMS already has content. Nothing was changed.");
  process.exit(0);
}
const others = [["ur", ur], ["ar", ar]] as const;
const file = (f: string) => path.resolve("public", f.replace(/^\//, ""));

const serviceId: Record<string, number> = {};
for (const [i, s] of services.entries()) {
  const text = (d: typeof en) => { const x = d.services[s.slug]; return { name: x.name, short: x.short, who: x.who, problem: x.problem, gets: x.gets.join("\n"), example: { start: x.example[0], work: x.example[1], end: x.example[2] } }; };
  const doc = await payload.create({ collection: "services", locale: "en", data: { slug: s.slug, path: s.path, from: s.from, order: (i + 1) * 10, _status: "published", ...text(en) } });
  serviceId[s.slug] = doc.id;
  for (const [locale, d] of others) await payload.update({ collection: "services", id: doc.id, locale, data: { _status: "published", ...text(d) } });
}
for (const [i, p] of projects.entries()) {
  const media = async (f: string) => (await payload.create({ collection: "media", locale: "en", data: { alt: en.projects[p.slug].title }, filePath: file(f) })).id;
  const poster = await media(p.poster), video = await media(p.video);
  const doc = await payload.create({ collection: "projects", locale: "en", data: { slug: p.slug, kind: p.kind, service: serviceId[p.service], label: p.label, ratio: p.ratio, sound: "sound" in p, order: (i + 1) * 10, poster, video, _status: "published", ...en.projects[p.slug] } });
  for (const [locale, d] of others) await payload.update({ collection: "projects", id: doc.id, locale, data: { _status: "published", ...d.projects[p.slug] } });
}
const home = (d: typeof en) => ({ headline: d.hero.one.join("\n"), headline2: d.hero.two.join("\n"), sub: d.hero.sub });
await payload.updateGlobal({ slug: "home", locale: "en", data: { ...home(en), sections: homeSections.map((section) => ({ section, show: true })) } });
const pages = (d: typeof en) => ({ aboutTitle: d.about.title, aboutBody: d.about.body.join("\n\n"), privacy: d.privacy.body.join("\n\n") });
const saved = await payload.updateGlobal({ slug: "pages", locale: "en", data: { ...pages(en), faqs: en.service.faqs } });
await payload.updateGlobal({ slug: "settings", locale: "en", data: { footerLine: en.footer.line } });
for (const [locale, d] of others) {
  await payload.updateGlobal({ slug: "home", locale, data: home(d) });
  await payload.updateGlobal({ slug: "pages", locale, data: { ...pages(d), faqs: saved.faqs?.map((f, i) => ({ id: f.id, ...d.service.faqs[i] })) } });
  await payload.updateGlobal({ slug: "settings", locale, data: { footerLine: d.footer.line } });
}
payload.logger.info("Starting content copied into the CMS.");
process.exit(0);
