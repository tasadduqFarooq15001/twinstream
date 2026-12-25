import { notFound } from "next/navigation";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/terms">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/terms", t.nav.terms, t.nav.terms);
}

export default async function Terms({ params }: PageProps<"/[lang]/terms">) {
  const { t, site } = await load(params);
  if (!site.terms.length) notFound(); // appears once the text is written in the CMS
  return <section className="light plain"><div className="wrap prose small"><h1 className="display">{t.nav.terms}</h1>{site.terms.map((p) => <p key={p}>{p}</p>)}</div></section>;
}
