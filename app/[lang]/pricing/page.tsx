import { Cta, ServiceRows } from "@/components/Parts";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/pricing">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/pricing", t.pricing.title, t.pricing.intro);
}

export default async function Pricing({ params }: PageProps<"/[lang]/pricing">) {
  const { lang, t } = await load(params);
  return (
    <>
      <section className="page-head"><div className="wrap"><h1 className="display">{t.pricing.title}</h1><p className="lede">{t.pricing.intro}</p></div></section>
      <section className="light pad">
        <div className="wrap">
          <h2 className="h2">{t.nav.video}</h2><ServiceRows t={t} lang={lang} path="video" />
          <h2 className="h2 gap">{t.nav.software}</h2><ServiceRows t={t} lang={lang} path="software" />
        </div>
      </section>
      <Cta t={t} lang={lang} />
    </>
  );
}