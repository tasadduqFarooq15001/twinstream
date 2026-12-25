import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/privacy", t.privacy.title, t.privacy.body[1]);
}

export default async function Privacy({ params }: PageProps<"/[lang]/privacy">) {
  const { t } = await load(params);
  return (
    <>
      <section className="page-head"><div className="wrap"><h1 className="display">{t.privacy.title}</h1></div></section>
      <section className="light pad"><div className="wrap prose small">{t.privacy.body.map((p) => <p key={p}>{p}</p>)}</div></section>
    </>
  );
}