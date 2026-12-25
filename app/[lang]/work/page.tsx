import { Cta } from "@/components/Parts";
import { WorkGrid } from "@/components/Work";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/work">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/work", t.nav.work, t.work.intro);
}

export default async function Work({ params }: PageProps<"/[lang]/work">) {
  const { lang, t } = await load(params);
  return (
    <>
      <section className="page-head"><div className="wrap"><h1 className="display">{t.nav.work}</h1><p className="lede">{t.work.intro}</p></div></section>
      <section className="light pad"><div className="wrap"><WorkGrid t={t} lang={lang} filters /></div></section>
      <Cta t={t} lang={lang} />
    </>
  );
}