import { LeadForm } from "@/components/LeadForm";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/contact", t.contact.title, t.contact.intro);
}

export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang, t } = await load(params);
  return (
    <section className="page-head contact">
      <div className="wrap contact-in">
        <div><h1 className="display">{t.contact.title}</h1><p className="lede">{t.contact.intro}</p></div>
        <LeadForm t={t} lang={lang} />
      </div>
    </section>
  );
}