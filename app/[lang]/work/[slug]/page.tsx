import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow, Cta } from "@/components/Parts";
import { Compare, Testimonials } from "@/components/Work";
import { siteUrl } from "@/content/site";
import { load, pageMeta } from "@/lib/i18n";
import { slugs } from "@/lib/site";

export const dynamicParams = true; // projects added in the CMS later
export const generateStaticParams = () => slugs("projects");

export async function generateMetadata({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, site } = await load(params);
  const { slug } = await params;
  const p = site.projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return pageMeta(lang, `/work/${slug}`, p.seo?.title ?? p.title, p.seo?.description ?? p.text, p.poster);
}

export default async function ProjectPage({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, t, site } = await load(params);
  const { slug } = await params;
  const i = site.projects.findIndex((x) => x.slug === slug), p = site.projects[i];
  if (!p) notFound();
  const service = site.services.find((s) => s.slug === p.service);
  const next = site.projects.length > 1 ? site.projects[(i + 1) % site.projects.length] : null;
  const said = site.testimonials.filter((x) => x.project === p.slug);
  const pick = { work: t.work, nav: t.nav, testimonials: t.testimonials };
  const wide = ratioOf(p.ratio) > 1.2;
  const facts: [string, React.ReactNode][] = [];
  if (service) facts.push([t.work.service, <Link key="s" href={`/${lang}/services/${service.slug}`}>{service.name}</Link>]);
  if (p.industry) facts.push([t.work.industry, p.industry]);
  if (p.kind === "video") facts.push([t.work.format, <bdi key="f">{p.ratio.replaceAll(" ", "").replace("/", ":")}</bdi>]);
  facts.push([t.work.client, p.label === "own" ? "TwinStream" : p.label === "concept" ? t.work.concept : p.confidential ? t.work.confidential : p.client]);
  if (p.stack) facts.push([t.work.stack, p.stack]);
  const abs = (u: string) => (u.startsWith("http") ? u : siteUrl + u);
  const schema = p.video && { "@context": "https://schema.org", "@type": "VideoObject", name: p.title, description: p.text, thumbnailUrl: abs(p.poster), contentUrl: abs(p.video) };
  return (
    <>
      <section className="page-head project">
        <div className={`wrap project-in${wide ? " project-wide" : ""}`}>
          <div>
            <Link className="text-link back" href={`/${lang}/work`}>{t.work.back}</Link>
            <h1 className="display">{p.title}</h1>
            <p className="lede">{p.text}</p>
            <dl>{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            {p.live && <a className="btn" href={p.live} rel="noopener">{t.work.live}</a>}
          </div>
          {p.before && p.video ? <Compare before={p.before} after={p.video} ratio={p.ratio} t={pick} />
            : p.embed ? <iframe className="player" src={p.embed} title={p.title} style={{ aspectRatio: p.ratio }} allow="fullscreen; picture-in-picture" />
            : p.video ? (
              <video className="player" src={p.video} poster={p.poster} controls playsInline loop={!p.sound} muted={!p.sound} preload="metadata" style={{ aspectRatio: p.ratio }} aria-label={p.title}>
                {p.captions && <track kind="captions" src={p.captions} default />}
              </video>
            // eslint-disable-next-line @next/next/no-img-element
            ) : <img className="player" src={p.poster} alt={p.posterAlt ?? ""} style={{ aspectRatio: p.ratio }} />}
        </div>
      </section>
      {(p.problem || p.solution || p.features?.length) && (
        <section className="light pad"><div className="wrap fit">
          {p.problem && <div><h2 className="h3">{t.work.problem}</h2><p className="big">{p.problem}</p></div>}
          {p.solution && <div><h2 className="h3">{t.work.solution}</h2><p>{p.solution}</p></div>}
          {!!p.features?.length && <div><h2 className="h3">{t.work.features}</h2><ul className="gets">{p.features.map((f) => <li key={f}>{f}</li>)}</ul></div>}
        </div></section>
      )}
      {!!p.metrics?.length && <section className="pad"><div className="wrap"><h2 className="h3">{t.work.result}</h2><dl className="metrics">{p.metrics.map((m) => <div key={m.label}><dd className="display">{m.value}</dd><dt>{m.label}</dt></div>)}</dl></div></section>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {!!p.shots?.length && <section className="pad"><div className="wrap shots">{p.shots.map((x) => <img key={x.url} src={x.url} alt={x.alt} width={x.width} height={x.height} loading="lazy" />)}</div></section>}
      {said.length > 0 && <section className="pad"><div className="wrap"><Testimonials t={pick} items={said} /></div></section>}
      {next && <Link className="crossover" href={`/${lang}/work/${next.slug}`}><span className="wrap"><small>{t.work.next}</small><b className="h2">{next.title}</b><Arrow /></span></Link>}
      <Cta t={t} lang={lang} service={p.service} />
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />}
    </>
  );
}

function ratioOf(ratio: string) {
  const [w, h] = ratio.split("/").map(Number);
  return w / h;
}