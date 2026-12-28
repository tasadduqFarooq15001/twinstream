import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow, Cta, JsonLd } from "@/components/Parts";
import { Compare, Testimonials, WorkGrid } from "@/components/Work";
import { siteUrl } from "@/content/site";
import { crumbs, load, pageMeta } from "@/lib/i18n";
import { listPosts } from "@/lib/posts";
import { cardOf, slugs } from "@/lib/site";

export const dynamicParams = true; // projects added in the CMS later
export const generateStaticParams = () => slugs("projects");

export async function generateMetadata({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, site } = await load(params);
  const { slug } = await params;
  const p = site.projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return pageMeta(lang, `/work/${slug}`, p.seo?.title ?? p.title, p.seo?.description ?? p.text, `/og/${p.slug}.jpg`);
}

export default async function ProjectPage({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, t, site } = await load(params);
  const { slug } = await params;
  const i = site.projects.findIndex((x) => x.slug === slug), p = site.projects[i];
  if (!p) notFound();
  const service = site.services.find((s) => s.slug === p.service);
  // same service first, then same industry, then whatever follows in the list
  const near = [...site.projects.slice(i + 1), ...site.projects.slice(0, i)];
  const rank = (x: typeof p) => (x.service === p.service ? 0 : x.industry && x.industry === p.industry ? 1 : 2);
  const related = near.map((x, k) => ({ x, k })).sort((a, b) => rank(a.x) - rank(b.x) || a.k - b.k).slice(0, 2).map(({ x }) => x);
  const posts = await listPosts(lang), article = posts.find((x) => x.project === p.slug) ?? posts.find((x) => x.service === p.service);
  const said = site.testimonials.filter((x) => x.project === p.slug);
  const pick = { work: t.work, nav: t.nav, testimonials: t.testimonials };
  const wide = ratioOf(p.ratio) > 1.2;
  const facts: [string, React.ReactNode][] = [];
  if (service) facts.push([t.work.service, <Link key="s" href={`/${lang}/services/${service.slug}`}>{service.name}</Link>]);
  if (p.industry) facts.push([t.work.industry, p.industry]);
  if (p.kind === "video") facts.push([t.work.format, <bdi key="f">{p.ratio.replaceAll(" ", "").replace("/", ":")}</bdi>]);
  if (p.seconds) facts.push([t.work.length, <bdi key="l">{Math.floor(p.seconds / 60)}:{String(Math.round(p.seconds % 60)).padStart(2, "0")}</bdi>]);
  facts.push([t.work.client, p.label === "own" ? "TwinStream" : p.label === "concept" ? t.work.concept : p.confidential ? t.work.confidential : p.client]);
  if (p.stack) facts.push([t.work.stack, p.stack]);
  const abs = (u: string) => (u.startsWith("http") ? u : siteUrl + u);
  const schema: object[] = [crumbs(lang, [t.nav.home, ""], [t.nav.work, "/work"], [p.title, `/work/${p.slug}`])];
  // Google needs the date, so without one there is no video markup
  if (p.shownSince && (p.video || p.embed)) schema.push({
    "@context": "https://schema.org", "@type": "VideoObject", name: p.title, description: p.text, thumbnailUrl: abs(p.poster), uploadDate: p.shownSince,
    ...(p.seconds && { duration: `PT${Math.round(p.seconds)}S` }), ...(p.video ? { contentUrl: abs(p.video) } : { embedUrl: p.embed }),
  });
  return (
    <>
      <section className="page-head project">
        <div className={`wrap project-in${wide ? " project-wide" : ""}`} style={{ "--ratio": p.ratio } as React.CSSProperties}>
          <div>
            <Link className="text-link back" href={`/${lang}/work`}>{t.work.back}</Link>
            <h1 className="display">{p.title}</h1>
            <p className="lede">{p.text}</p>
            <dl>{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <Link className="btn" href={`/${lang}/contact?service=${p.service}`}>{t.work.like}</Link>
            {p.live && <a className="btn btn-line" href={p.live} rel="noopener">{t.work.live}</a>}
          </div>
          {p.before && p.video ? <Compare before={p.before} after={p.video} ratio={p.ratio} t={pick} />
            : p.embed ? <iframe className="player" src={p.embed} title={p.title} style={{ aspectRatio: p.ratio }} allow="fullscreen; picture-in-picture" />
            : p.video ? (
              <video className="player" src={p.video} poster={p.poster} controls playsInline loop={!p.sound} muted={!p.sound} preload="none" style={{ aspectRatio: p.ratio }} aria-label={p.title}>
                {p.captions && <track kind="captions" src={p.captions} default />}
              </video>
            // eslint-disable-next-line @next/next/no-img-element
            ) : <img className="player" src={p.poster} alt={p.posterAlt ?? ""} style={{ aspectRatio: p.ratio }} />}
        </div>
      </section>
      {!!p.clips?.length && (
        <section className="pad"><div className="wrap"><h2 className="h3">{t.work.series}</h2>
          <div className="clips">{p.clips.map((c) => (
            <figure key={c.video}><video src={c.video} poster={c.poster} controls playsInline preload="none" style={{ aspectRatio: p.ratio }} aria-label={c.title} /><figcaption>{c.title}</figcaption></figure>
          ))}</div>
        </div></section>
      )}
      {(p.problem || p.role || p.decisions?.length || p.solution || p.features?.length) && (
        <section className="light pad"><div className="wrap fit">
          {p.problem && <div><h2 className="h3">{p.kind === "video" ? t.work.goal : t.work.problem}</h2><p className="big">{p.problem}</p></div>}
          {p.role && <div><h2 className="h3">{t.work.role}</h2><p>{p.role}</p></div>}
          {!!p.decisions?.length && <div><h2 className="h3">{t.work.decisions}</h2><ul className="gets">{p.decisions.map((d) => <li key={d}>{d}</li>)}</ul></div>}
          {p.solution && <div><h2 className="h3">{t.work.solution}</h2><p>{p.solution}</p></div>}
          {!!p.features?.length && <div><h2 className="h3">{t.work.features}</h2><ul className="gets">{p.features.map((f) => <li key={f}>{f}</li>)}</ul></div>}
        </div></section>
      )}
      {!!p.transcript?.length && <section className="pad"><div className="wrap prose small"><h2 className="h3">{t.work.transcript}</h2>{p.transcript.map((x) => <p key={x}>{x}</p>)}</div></section>}
      {!!p.metrics?.length && <section className="pad"><div className="wrap"><h2 className="h3">{t.work.result}</h2><dl className="metrics">{p.metrics.map((m) => <div key={m.label}><dd className="display">{m.value}</dd><dt>{m.label}</dt></div>)}</dl></div></section>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {!!p.shots?.length && <section className="pad"><div className="wrap shots">{p.shots.map((x) => <img key={x.url} src={x.url} alt={x.alt} width={x.width} height={x.height} loading="lazy" />)}</div></section>}
      {said.length > 0 && <section className="pad"><div className="wrap"><Testimonials t={pick} items={said} /></div></section>}
      {related.length > 0 && <section className="light pad"><div className="wrap"><h2 className="h2">{t.work.relatedWork}</h2><div className="pair"><WorkGrid items={related.map((x) => cardOf(x, site))} t={pick} lang={lang} /></div></div></section>}
      {article && <Link className="crossover" href={`/${lang}/blog/${article.slug}`}><span className="wrap"><small>{t.blog.related}</small><b className="h2">{article.title}</b><Arrow /></span></Link>}
      <Cta t={t} lang={lang} service={p.service} />
      <JsonLd data={schema} />
    </>
  );
}

function ratioOf(ratio: string) {
  const [w, h] = ratio.split("/").map(Number);
  return w / h;
}