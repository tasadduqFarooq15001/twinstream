import { Fragment } from "react";
import Link from "next/link";
import { Mark, Tagline, Wordmark } from "@/components/Logo";
import { JsonLd, Process, Streams } from "@/components/Parts";
import { RibbonCanvas } from "@/components/RibbonCanvas";
import { SoftwareScene } from "@/components/Scenes";
import { Story } from "@/components/Story";
import { Testimonials, WorkGrid } from "@/components/Work";
import { siteUrl } from "@/content/site";
import { load, pageMeta } from "@/lib/i18n";
import { cardOf } from "@/lib/site";
import type { HomeSection } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang, t } = await load(params);
  return { ...pageMeta(lang, "", t.meta.title, t.meta.description), title: { absolute: t.meta.title } };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang, t, site } = await load(params);
  const showSaid = site.testimonials.length > 0 || process.env.NODE_ENV !== "production";
  const sections: Record<HomeSection, React.ReactNode> = {
    streams: <Streams t={t} lang={lang} services={site.services} />,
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
      <Story t={t} lang={lang} />

      {site.sections.map((s) => <Fragment key={s}>{sections[s]}</Fragment>)}

      <section className="closing" data-scene>
        <RibbonCanvas scene="closing" />
        <div className="closing-in">
          <div data-logo-target className="closing-mark"><Mark /></div>
          <div className="closing-name"><Wordmark /></div>
          <h2 className="sr-only">{t.closing.title}</h2>
          <Tagline />
          <p>{t.cta.body}</p>
          <Link className="btn" href={`/${lang}/contact`}>{t.nav.start}</Link>
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: "TwinStream", url: siteUrl, inLanguage: lang, publisher: { "@id": `${siteUrl}/#org` } }} />
    </>
  );
}