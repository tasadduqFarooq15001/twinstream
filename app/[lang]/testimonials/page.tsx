import { notFound } from "next/navigation";
import { Cta, FindUs, PageHead } from "@/components/Parts";
import { Testimonials } from "@/components/Work";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/testimonials">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/testimonials", ...t.seo.testimonials);
}

export default async function Page({ params }: PageProps<"/[lang]/testimonials">) {
  const { lang, t, site } = await load(params);
  // Nothing to show yet: keep the live site free of empty frames.
  if (!site.testimonials.length && process.env.NODE_ENV === "production") notFound();
  return (
    <>
      <PageHead title={t.testimonials.title} pose="wave" />
      <section className="pad-s"><div className="wrap"><Testimonials t={{ work: t.work, nav: t.nav, testimonials: t.testimonials }} items={site.testimonials} /></div></section>
      <FindUs t={t} lang={lang} site={site} />
      <Cta t={t} lang={lang} />
    </>
  );
}