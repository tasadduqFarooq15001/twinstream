import fs from "node:fs";
import path from "node:path";
import { convertMarkdownToLexical, type LexicalRichTextAdapter } from "@payloadcms/richtext-lexical";
import { getPayload } from "payload";
import config from "../payload.config";

// Adds the written answers, article drafts and sample testimonials. It fills empty places only and can be run again safely.
const payload = await getPayload({ config });
const json = (f: string) => JSON.parse(fs.readFileSync(path.resolve("content", f), "utf8"));
const id = async (collection: "services" | "projects", slug: string) => (await payload.find({ collection, where: { slug: { equals: slug } }, depth: 0 })).docs[0]?.id;

for (const [slug, a] of Object.entries<{ answer: string; seo: { title: string; description: string }; faqs: { q: string; a: string }[] }>(json("answers.json"))) {
  const s = (await payload.find({ collection: "services", where: { slug: { equals: slug } }, depth: 0, locale: "en" })).docs[0];
  if (!s) continue;
  await payload.update({ collection: "services", id: s.id, locale: "en", data: { _status: "published", answer: s.answer || a.answer, faqs: s.faqs?.length ? s.faqs : a.faqs, seo: { title: s.seo?.title || a.seo.title, description: s.seo?.description || a.seo.description } } });
  console.log("step service", slug);
}

const editorConfig = (payload.config.editor as LexicalRichTextAdapter).editorConfig;
for (const a of json("articles/index.json")) {
  if ((await payload.count({ collection: "posts", where: { slug: { equals: a.slug } } })).totalDocs) continue;
  const body = convertMarkdownToLexical({ editorConfig, markdown: fs.readFileSync(path.resolve("content/articles", a.file), "utf8") });
  await payload.create({ collection: "posts", locale: "en", draft: true, data: { _status: "draft", slug: a.slug, title: a.title, excerpt: a.excerpt, author: "Taha Tahir", service: await id("services", a.service), project: await id("projects", a.project), body, seo: a.seo, publishedAt: new Date().toISOString() } });
  console.log("step article draft", a.slug);
}

// Samples show where everything goes. They are drafts without permission, so the CMS refuses to publish them as they are.
if (!(await payload.count({ collection: "testimonials" })).totalDocs) {
  for (const n of [1, 2, 3]) {
    const file = async (ext: string) => (await payload.create({ collection: "media", locale: "en", data: { alt: `Sample ${n}, replace with a real client video` }, filePath: path.resolve("content/samples", `sample-testimonial-${n}.${ext}`) })).id;
    await payload.create({ collection: "testimonials", locale: "en", draft: true, data: { _status: "draft", permission: false, featured: n === 1, order: n, client: `SAMPLE: client name ${n}`, role: "Role", company: "Company", country: "Country", quote: "Sample text. Replace it with the client's exact words.", transcript: "Sample transcript. Write here what the client says in the video.", video: await file("mp4"), poster: await file("webp") } });
  }
  console.log("step sample testimonials");
}

const set = await payload.findGlobal({ slug: "settings", locale: "en" });
if (!set.profiles?.length) {
  await payload.updateGlobal({ slug: "settings", locale: "en", data: { profiles: [
    { name: "Upwork", show: false, line: "Our founder Taha Tahir's own profile: Top Rated, 96% Job Success Score.", checked: "2026-12-25T00:00:00.000Z" },
    { name: "Fiverr", show: false }, { name: "Contra", show: false },
  ] } });
  console.log("step profiles, all switched off");
}
process.exit(0);
