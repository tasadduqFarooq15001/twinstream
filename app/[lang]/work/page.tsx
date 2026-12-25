import { Cta, PageHead } from "@/components/Parts";
import { WorkGrid } from "@/components/Work";
import { load, pageMeta } from "@/lib/i18n";
import { cardOf } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/work">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/work", t.nav.work, t.work.intro);
}

export default async function Work({ params }: PageProps<"/[lang]/work">) {
  const { lang, t, site } = await load(params);
  return (
    <>
      <PageHead title={t.nav.work} intro={t.work.intro} pose="rise" />
      <section className="light pad-s"><div className="wrap"><WorkGrid items={site.projects.map((p) => cardOf(p, site))} t={{ work: t.work, nav: t.nav, testimonials: t.testimonials }} lang={lang} filters /></div></section>
      <Cta t={t} lang={lang} />
    </>
  );
}