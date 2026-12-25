import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta, Process, ServiceRows } from "@/components/Parts";
import { Testimonials, WorkCard } from "@/components/Work";
import { projects, services, siteUrl, testimonials } from "@/content/site";
import { load, pageMeta } from "@/lib/i18n";

const hubs = ["video", "software"] as const;
const hubOf = (s: string) => hubs.find((h) => h === s);

export const generateStaticParams = () => [...hubs, ...services.map((s) => s.slug)].map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, t } = await load(params);
  const { slug } = await params;
  const hub = hubOf(slug), s = services.find((x) => x.slug === slug);
  if (hub) return pageMeta(lang, `/services/${slug}`, t.hubs[hub].title, t.hubs[hub].intro);
  if (!s) notFound();
  const c = t.services[s.slug];
  return pageMeta(lang, `/services/${slug}`, c.name, `${c.short} ${c.problem}`);
}

export default async function Service({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, t } = await load(params);
  const { slug } = await params;
  const hub = hubOf(slug);
  if (hub)
    return (
      <>
        <section className="page-head"><div className="wrap"><h1 className="display">{t.hubs[hub].title}</h1><p className="lede">{t.hubs[hub].intro}</p></div></section>
        <section className="light pad"><div className="wrap"><ServiceRows t={t} lang={lang} path={hub} /></div></section>
        <Cta t={t} lang={lang} />
      </>
    );

  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();
  const c = t.services[s.slug];
  const work = projects.filter((p) => p.service === s.slug);
  const said = testimonials.filter((x) => x.service === s.slug);
  const related = services.filter((x) => x.path === s.path && x.slug !== s.slug).slice(0, 4);
  const schema = { "@context": "https://schema.org", "@type": "Service", name: c.name, description: c.short, provider: { "@type": "Organization", name: "TwinStream", url: siteUrl }, areaServed: ["GB", "US", "EU", "AU"] };
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <Link className="text-link" href={`/${lang}/services/${s.path}`}>{t.hubs[s.path].title}</Link>
          <h1 className="display">{c.name}</h1>
          <p className="lede">{c.short}</p>
          <div className="head-act"><Link className="btn" href={`/${lang}/contact?service=${s.slug}`}>{t.nav.start}</Link><p>{t.service.price} <bdi>${s.from}</bdi></p></div>
        </div>
      </section>
      <section className="light pad">
        <div className="wrap duo">
          <div><h2 className="h3">{t.service.problem}</h2><p className="big">{c.problem}</p></div>
          <div><h2 className="h3">{t.service.gets}</h2><ul className="gets">{c.gets.map((g) => <li key={g}>{g}</li>)}</ul></div>
        </div>
      </section>
      {work.length > 0 && <section className="pad"><div className="wrap"><h2 className="h2">{t.service.work}</h2><div className="work-one">{work.map((p) => <WorkCard key={p.slug} p={p} t={t} lang={lang} />)}</div></div></section>}
      {said.length > 0 && <section className="pad"><div className="wrap"><h2 className="h2">{t.testimonials.title}</h2><Testimonials t={t} items={said} /></div></section>}
      <section className="pad"><div className="wrap"><Process t={t} /></div></section>
      <section className="light pad">
        <div className="wrap duo">
          <div><h2 className="h2">{t.service.faq}</h2><div className="faqs">{t.service.faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></div>
          <div><h2 className="h2">{t.service.related}</h2><ul className="svc-list">{related.map((r) => <li key={r.slug}><Link href={`/${lang}/services/${r.slug}`}><span>{t.services[r.slug].name}</span></Link></li>)}</ul></div>
        </div>
      </section>
      <Cta t={t} lang={lang} service={s.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </>
  );
}