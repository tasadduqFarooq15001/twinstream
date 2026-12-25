import { Cta, PageHead, ServiceRows } from "@/components/Parts";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/pricing">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/pricing", t.pricing.title, t.pricing.intro);
}

export default async function Pricing({ params }: PageProps<"/[lang]/pricing">) {
  const { lang, t, site } = await load(params);
  return (
    <>
      <PageHead title={t.pricing.title} intro={t.pricing.intro} pose="braid" />
      <section className="light pad">
        <div className="wrap">
          <h2 className="h2">{t.nav.video}</h2><ServiceRows t={t} lang={lang} services={site.services.filter((s) => s.path === "video")} />
          <h2 className="h2 gap">{t.nav.software}</h2><ServiceRows t={t} lang={lang} services={site.services.filter((s) => s.path === "software")} />
        </div>
      </section>
      <Cta t={t} lang={lang} />
    </>
  );
}