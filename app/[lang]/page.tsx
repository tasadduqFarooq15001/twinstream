import { Fragment } from "react";
import Link from "next/link";
import { Mark, Wordmark } from "@/components/Logo";
import { Arrow, Process, Streams } from "@/components/Parts";
import { RibbonCanvas } from "@/components/RibbonCanvas";
import { AdsScene, EditScene, PostsScene, SoftwareScene } from "@/components/Scenes";
import { Testimonials, WorkGrid } from "@/components/Work";
import { load, pageMeta } from "@/lib/i18n";
import { cardOf } from "@/lib/site";
import type { HomeSection } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang, t } = await load(params);
  return { ...pageMeta(lang, "", t.meta.title, t.meta.description), title: { absolute: t.meta.title } };
}

const line = (x: string) => <span key={x} className="line"><span>{x} </span></span>;

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang, t, site } = await load(params);
  const showSaid = site.testimonials.length > 0 || process.env.NODE_ENV !== "production";
  const sections: Record<HomeSection, React.ReactNode> = {
    streams: <Streams t={t} lang={lang} services={site.services} />,
    edit: <EditScene t={t} lang={lang} />,
    posts: <PostsScene t={t} lang={lang} />,
    ads: <AdsScene t={t} lang={lang} />,
    software: <SoftwareScene t={t} lang={lang} />,
    work: site.projects.length > 0 && (
      <section className="light pad">
        <div className="wrap">
          <div className="row-head">
            <div><h2 className="display reveal">{t.work.title}</h2><p className="lede">{t.work.intro}</p></div>
            <Link className="text-link" href={`/${lang}/work`}>{t.work.view}</Link>
          </div>
          <WorkGrid items={site.projects.slice(0, 4).map((p) => cardOf(p, site))} t={{ work: t.work, nav: t.nav, testimonials: t.testimonials }} lang={lang} />
        </div>
      </section>
    ),
    testimonials: showSaid && (
      <section className="pad">
        <div className="wrap">
          <h2 className="display reveal">{t.testimonials.title}</h2>
          <Testimonials t={{ work: t.work, nav: t.nav, testimonials: t.testimonials }} items={site.testimonials} />
        </div>
      </section>
    ),
    process: <section className="light pad"><div className="wrap"><Process t={t} /></div></section>,
  };
  return (
    <>
      <section className="hero" data-scene>
        <div className="hero-stage">
          <div className="hero-copy wrap">
            <div className="hero-heads">
              <h1 className="display h-one">{t.hero.one.map(line)}<span className="gold">{t.hero.one2.map(line)}</span></h1>
              <p className="display h-two" aria-hidden="true">{line(t.hero.two)}</p>
            </div>
            <div className="hero-more">
              <p>{t.hero.sub}</p>
              <Link className="btn" href={`/${lang}/contact`}>{t.nav.start}</Link>
            </div>
          </div>
          <div className="hero-art">
            <RibbonCanvas scene="hero" />
            <div className="hero-rows wrap" aria-hidden="true">
              {t.hero.rows.map((r) => <p key={r}><span data-row className="line"><span>{r}</span></span></p>)}
            </div>
          </div>
          <nav className="split" aria-label={t.nav.services}>
            <Link href={`/${lang}/services/video`}><b>{t.nav.video}</b><span>{t.hero.videoLine}</span><Arrow /></Link>
            <Link href={`/${lang}/services/software`}><b>{t.nav.software}</b><span>{t.hero.softwareLine}</span><Arrow /></Link>
          </nav>
        </div>
      </section>

      {site.sections.map((s) => <Fragment key={s}>{sections[s]}</Fragment>)}

      <section className="closing" data-scene>
        <RibbonCanvas scene="closing" />
        <div className="closing-in">
          <div data-logo-target className="closing-mark"><Mark /></div>
          <div className="closing-name"><Wordmark /></div>
          <h2>{t.closing.title}</h2>
          <p>{t.cta.body}</p>
          <Link className="btn" href={`/${lang}/contact`}>{t.nav.start}</Link>
        </div>
      </section>
    </>
  );
}