import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta } from "@/components/Parts";
import { siteUrl } from "@/content/site";
import { load, pageMeta } from "@/lib/i18n";
import { listPosts } from "@/lib/posts";
import { slugs } from "@/lib/site";

export const dynamicParams = true;
export const generateStaticParams = () => slugs("posts");
const find = async (lang: string, slug: string) => (await listPosts(lang)).find((p) => p.slug === slug) ?? notFound();

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { lang } = await load(params);
  const { slug } = await params;
  const p = await find(lang, slug);
  return pageMeta(lang, `/blog/${slug}`, p.seo.title ?? p.title, p.seo.description ?? p.excerpt, p.cover?.url);
}

export default async function Article({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, t } = await load(params);
  const { slug } = await params;
  const p = await find(lang, slug);
  const schema = { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.excerpt, datePublished: p.date, dateModified: p.updated, inLanguage: lang, author: { "@type": "Organization", name: "TwinStream", url: siteUrl }, ...(p.cover && { image: new URL(p.cover.url, siteUrl).href }) };
  return (
    <>
      <article className="light plain article"><div className="wrap">
        <Link className="text-link back" href={`/${lang}/blog`}>{t.blog.back}</Link>
        <h1 className="display">{p.title}</h1>
        <p className="lede"><time dateTime={p.date}>{p.day}</time></p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.cover && <img className="article-cover" src={p.cover.url} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} />}
        <RichText className="article-body" data={p.body} />
      </div></article>
      <Cta t={t} lang={lang} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </>
  );
}
