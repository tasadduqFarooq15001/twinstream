import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta, PageHead } from "@/components/Parts";
import { load, pageMeta } from "@/lib/i18n";
import { listPosts } from "@/lib/posts";

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/blog", t.blog.title, t.blog.intro);
}

export default async function Blog({ params }: PageProps<"/[lang]/blog">) {
  const { lang, t } = await load(params);
  const posts = await listPosts(lang);
  if (!posts.length) notFound(); // no links lead here until the first article is out
  return (
    <>
      <PageHead title={t.blog.title} intro={t.blog.intro} pose="wave" />
      <section className="light pad"><div className="wrap posts-list">
        {posts.map((p) => (
          <Link key={p.slug} href={`/${lang}/blog/${p.slug}`} className="card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.cover && <img src={p.cover.url} alt={p.cover.alt} width={p.cover.width} height={p.cover.height} loading="lazy" />}
            <time dateTime={p.date}>{p.day}</time>
            <h2 className="h2">{p.title}</h2>
            <p>{p.excerpt}</p>
            <span className="card-go">{t.blog.read}</span>
          </Link>
        ))}
      </div></section>
      <Cta t={t} lang={lang} />
    </>
  );
}
