import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta } from "@/components/Parts";
import { projects } from "@/content/site";
import { load, pageMeta } from "@/lib/i18n";

export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, t } = await load(params);
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return pageMeta(lang, `/work/${slug}`, t.projects[p.slug].title, t.projects[p.slug].text);
}

export default async function ProjectPage({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, t } = await load(params);
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const c = t.projects[p.slug];
  return (
    <>
      <section className="page-head project">
        <div className="wrap project-in">
          <div>
            <Link className="text-link" href={`/${lang}/work`}>{t.work.back}</Link>
            <h1 className="display">{c.title}</h1>
            <p className="lede">{c.text}</p>
            <dl>
              <div><dt>{t.work.service}</dt><dd><Link href={`/${lang}/services/${p.service}`}>{t.services[p.service].name}</Link></dd></div>
              <div><dt>{t.work.format}</dt><dd><bdi>{p.ratio.replaceAll(" ", "").replace("/", ":")}</bdi></dd></div>
              <div><dt>{p.concept ? t.work.concept : t.work.own}</dt><dd>TwinStream</dd></div>
            </dl>
          </div>
          <video className="player" src={p.video} poster={p.poster} controls playsInline loop={!p.sound} muted={!p.sound} preload="metadata" style={{ aspectRatio: p.ratio }} aria-label={c.title} />
        </div>
      </section>
      <Cta t={t} lang={lang} service={p.service} />
    </>
  );
}