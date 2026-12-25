import { ConsentButton } from "@/components/Tools";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/privacy", t.privacy.title, t.privacy.body[1]);
}

export default async function Privacy({ params }: PageProps<"/[lang]/privacy">) {
  const { t, site: { settings: s } } = await load(params);
  // written by the site itself, so it always matches the tools that are switched on
  const asks = !!(s.tawk || s.ga);
  const tools = [asks && t.privacy.tools.consent, s.plausible && t.privacy.tools.plausible, !asks && t.privacy.tools.none].filter((x): x is string => !!x);
  return <section className="light plain"><div className="wrap prose small"><h1 className="display">{t.privacy.title}</h1>{[...t.privacy.body, ...tools].map((p) => <p key={p}>{p}</p>)}{asks && <ConsentButton label={t.consent.change} />}</div></section>;
}