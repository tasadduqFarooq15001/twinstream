import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow, Cta, Example, JsonLd, PageHead, Process, ServiceRows } from "@/components/Parts";
import { Testimonials, WorkCard } from "@/components/Work";
import { siteUrl } from "@/content/site";
import { crumbs, load, pageMeta } from "@/lib/i18n";
import { cardOf, slugs } from "@/lib/site";
import type { PoseName } from "@/lib/ribbons";

export const dynamicParams = true; // services added in the CMS later
const hubs = ["video", "software"] as const;
const hubOf = (s: string) => hubs.find((h) => h === s);
const poses: PoseName[] = ["wave", "rise", "braid", "sweep"];

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, t, site } = await load(params);
  const { slug } = await params;
  const hub = hubOf(slug), s = site.services.find((x) => x.slug === slug);
  if (hub) return pageMeta(lang, `/services/${slug}`, ...t.seo[hub]);
  if (!s) notFound();
  return pageMeta(lang, `/services/${slug}`, s.seo?.title ?? s.name, s.seo?.description ?? `${s.short} ${s.who}`);
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, t, site } = await load(params);
  const { slug } = await params;
  const pick = { work: t.work, nav: t.nav, testimonials: t.testimonials };
  const hub = hubOf(slug);
  if (hub) {
    const other = hub === "video" ? "software" : "video";
    const work = site.projects.filter((p) => p.kind === hub).slice(0, 3);
    return (
      <>
        <PageHead title={t.hubs[hub].title} intro={t.hubs[hub].intro} pose={hub === "video" ? "sweep" : "braid"}>
          <Link className="btn" href={`/${lang}/contact`}>{t.nav.start}</Link>
        </PageHead>
        <section className="light pad"><div className="wrap"><ServiceRows t={t} lang={lang} services={site.services.filter((s) => s.path === hub)} /></div></section>
        {work.length > 0 && (
          <section className="pad"><div className="wrap">
            <div className="row-head"><h2 className="h2">{t.service.work}</h2><Link className="text-link" href={`/${lang}/work`}>{t.work.view}</Link></div>
            <div className="trio">{work.map((p) => <WorkCard key={p.slug} p={cardOf(p, site)} t={pick} lang={lang} />)}</div>
          </div></section>
        )}
        <Link className="crossover" href={`/${lang}/services/${other}`}><span className="wrap"><b className="h2">{t.hubs[other].title}</b><Arrow /></span></Link>
        <Cta t={t} lang={lang} />
        <JsonLd data={crumbs(lang, [t.nav.home, ""], [t.hubs[hub].title, `/services/${hub}`])} />
      </>
    );
  }

  const i = site.services.findIndex((x) => x.slug === slug), s = site.services[i];
  if (!s) notFound();
  const work = site.projects.filter((p) => p.service === s.slug);
  const said = site.testimonials.filter((x) => x.service === s.slug);
  const related = site.services.filter((x) => x.path === s.path && x.slug !== s.slug).slice(0, 4);
  const schema = { "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.answer ?? s.short, url: `${siteUrl}/${lang}/services/${s.slug}`, provider: { "@type": "Organization", name: "TwinStream", url: siteUrl }, areaServed: ["GB", "US", "EU", "AU"] };
  return (
    <>
      <PageHead title={s.name} intro={s.answer ?? s.short} pose={poses[i % 4]} back={{ href: `/${lang}/services/${s.path}`, label: t.hubs[s.path].title }}>
        <div className="head-act"><Link className="btn" href={`/${lang}/contact?service=${s.slug}`}>{t.nav.start}</Link><p>{t.service.price} <bdi>${s.from}</bdi></p></div>
      </PageHead>
      <section className="light pad">
        <div className="wrap fit">
          <div><h2 className="h3">{t.service.who}</h2><p className="big">{s.who}</p></div>
          <div><h2 className="h3">{t.service.problem}</h2><p>{s.problem}</p></div>
          <div><h2 className="h3">{t.service.gets}</h2><ul className="gets">{s.gets.map((g) => <li key={g}>{g}</li>)}</ul></div>
        </div>
      </section>
      {s.example.length === 3 && <Example t={t} steps={s.example} />}
      {work.length > 0 && <section className="pad work-band"><div className="wrap"><h2 className="h2">{t.service.work}</h2><div className="trio">{work.slice(0, 3).map((p) => <WorkCard key={p.slug} p={cardOf(p, site)} t={pick} lang={lang} />)}</div></div></section>}
      {said.length > 0 && <section className="pad"><div className="wrap"><h2 className="h2">{t.testimonials.title}</h2><Testimonials t={pick} items={said} /></div></section>}
      <section className="light pad"><div className="wrap"><Process t={t} /></div></section>
      <section className="pad">
        <div className="wrap duo">
          <div><h2 className="h2">{t.service.faq}</h2><div className="faqs">{[...(s.faqs ?? []), ...site.faqs].map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></div>
          <div><h2 className="h2">{t.service.related}</h2><ul className="svc-list">{related.map((r) => <li key={r.slug}><Link href={`/${lang}/services/${r.slug}`}><span>{r.name}</span><Arrow /></Link></li>)}</ul></div>
        </div>
      </section>
      <Cta t={t} lang={lang} service={s.slug} />
      <JsonLd data={[schema, crumbs(lang, [t.nav.home, ""], [t.hubs[s.path].title, `/services/${s.path}`], [s.name, `/services/${s.slug}`])]} />
    </>
  );
}

export const generateStaticParams = async () => [...hubs.map((slug) => ({ slug })), ...(await slugs("services"))];