import { LeadForm } from "@/components/LeadForm";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/contact", t.contact.title, t.contact.intro);
}

export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang, t, site } = await load(params);
  const { settings: s } = site;
  return (
    <section className="contact">
      <div className="wrap contact-in">
        <div className="contact-side">
          <h1 className="display">{t.contact.title}</h1>
          <p className="lede">{t.contact.intro}</p>
          <div className="contact-next">
            <h2 className="h3">{t.contact.nextTitle}</h2>
            <ol>{t.contact.nextSteps.map((x) => <li key={x}>{x}</li>)}</ol>
          </div>
          {(s.calendar || s.email || s.whatsapp) && (
            <div className="contact-else">
              <h2 className="h3">{t.contact.other}</h2>
              {s.calendar && <a className="text-link" href={s.calendar}>{t.contact.book}</a>}
              {s.email && <a className="text-link" href={`mailto:${s.email}`}>{t.contact.emailUs}</a>}
              {s.whatsapp && <a className="text-link" href={`https://wa.me/${s.whatsapp}`}>{t.whatsapp}</a>}
            </div>
          )}
        </div>
        <LeadForm t={{ contact: t.contact, nav: t.nav, work: t.work }} lang={lang} services={site.services.map(({ slug, path, name }) => ({ slug, path, name }))} settings={{ calendar: s.calendar }} />
      </div>
    </section>
  );
}