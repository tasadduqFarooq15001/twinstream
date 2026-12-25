import { Cta } from "@/components/Parts";
import { Testimonials } from "@/components/Work";
import { testimonials } from "@/content/site";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/testimonials">) {
  const { lang, t } = await load(params);
  return { ...pageMeta(lang, "/testimonials", t.nav.testimonials, t.testimonials.intro), robots: testimonials.length ? undefined : { index: false } };
}

export default async function Page({ params }: PageProps<"/[lang]/testimonials">) {
  const { lang, t } = await load(params);
  return (
    <>
      <section className="page-head"><div className="wrap"><h1 className="display">{t.testimonials.title}</h1><p className="lede">{t.testimonials.intro}</p><Testimonials t={t} items={testimonials} /></div></section>
      <Cta t={t} lang={lang} />
    </>
  );
}