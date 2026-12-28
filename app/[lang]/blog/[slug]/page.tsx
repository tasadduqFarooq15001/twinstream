import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow, Cta, JsonLd } from "@/components/Parts";
import { siteUrl } from "@/content/site";
import { longDate } from "@/lib/date";
import { crumbs, load, pageMeta } from "@/lib/i18n";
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
  const { lang, t, site } = await load(params);
  const { slug } = await params;
  const p = await find(lang, slug);
  const service = site.services.find((x) => x.slug === p.service), project = site.projects.find((x) => x.slug === p.project);
  const schema = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: p.date, dateModified: p.updated, inLanguage: lang, mainEntityOfPage: `${siteUrl}/${lang}/blog/${p.slug}`,
    author: p.author ? { "@type": "Person", name: p.author } : { "@type": "Organization", name: "TwinStream", url: siteUrl }, publisher: { "@type": "Organization", name: "TwinStream", url: siteUrl },
    ...(p.cover && { image: new URL(p.cover.url, siteUrl).href }),
  };
  return (
    <>
      <article className="light plain article"><div className="wrap">
        <Link className="text-link back" href={`/${lang}/blog`}>{t.blog.back}</Link>
        <h1 className="display">{p.title}</h1>
        <p className="lede">{p.excerpt}</p>
        <p className="byline">{p.author && <span>{t.blog.by} <bdi>{p.author}</bdi></span>}<time dateTime={p.date}>{p.day}</time>{p.updated.slice(0, 10) > p.date.slice(0, 10) && <span>{t.blog.updated} <time dateTime={p.updated}>{longDate(lang, p.updated)}</time></span>}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.cover && <img className="article-cover" src={p.cover.url} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} />}
        <RichText className="article-body" data={p.body} />
      </div></article>
      {(service || project) && <section className="pad"><div className="wrap"><h2 className="h2">{t.blog.next}</h2><ul className="svc-list next-list">
        {service && <li><Link href={`/${lang}/services/${service.slug}`}><span>{service.name}</span><Arrow /></Link></li>}
        {project && <li><Link href={`/${lang}/work/${project.slug}`}><span>{project.title}</span><Arrow /></Link></li>}
      </ul></div></section>}
      <Cta t={t} lang={lang} service={p.service} />
      <JsonLd data={[schema, crumbs(lang, [t.nav.home, ""], [t.blog.title, "/blog"], [p.title, `/blog/${p.slug}`])]} />
    </>
  );
}
