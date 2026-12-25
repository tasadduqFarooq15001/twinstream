import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/privacy", t.privacy.title, t.privacy.body[1]);
}

export default async function Privacy({ params }: PageProps<"/[lang]/privacy">) {
  const { t } = await load(params);
  return <section className="light plain"><div className="wrap prose small"><h1 className="display">{t.privacy.title}</h1>{t.privacy.body.map((p) => <p key={p}>{p}</p>)}</div></section>;
}