import { Cta, Process } from "@/components/Parts";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/about", t.nav.about, t.about.body[0]);
}

export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang, t } = await load(params);
  return (
    <>
      <section className="page-head"><div className="wrap"><h1 className="display">{t.about.title}</h1></div></section>
      <section className="light pad"><div className="wrap prose">{t.about.body.map((p) => <p key={p}>{p}</p>)}</div></section>
      <section className="pad"><div className="wrap"><Process t={t} /></div></section>
      <Cta t={t} lang={lang} />
    </>
  );
}