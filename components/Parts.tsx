import Link from "next/link";
import type { Dict } from "@/content/en";
import type { PoseName } from "@/lib/ribbons";
import { longDate } from "@/lib/date";
import type { Path, Service, Site } from "@/lib/types";
import { Mark, Wordmark } from "./Logo";
import { RibbonCanvas } from "./RibbonCanvas";

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 28 14" width="28" height="14" aria-hidden="true">
      <path d="M0 7h26M20 1l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Header of every inner page: text on one side, its own ribbon composition on the other. */
export function PageHead({ title, intro, pose, back, children }: { title: string; intro?: string; pose: PoseName; back?: { href: string; label: string }; children?: React.ReactNode }) {
  return (
    <section className="page-head" data-scene>
      <div className="page-art"><RibbonCanvas scene="page" pose={pose} /></div>
      <div className="wrap page-copy">
        {back && <Link className="text-link back" href={back.href}>{back.label}</Link>}
        <h1 className="display">{title}</h1>
        {intro && <p className="lede">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function Process({ t }: { t: Dict }) {
  return (
    <div className="process">
      <h2 className="display">{t.process.title}</h2>
      <ol className="steps">
        {t.process.steps.map((s) => (
          <li key={s.t}><h3>{s.t}</h3><p>{s.d}</p></li>
        ))}
      </ol>
    </div>
  );
}

export function ServiceRows({ t, lang, services }: { t: Dict; lang: string; services: Service[] }) {
  return (
    <ul className="rows">
      {services.map((s) => (
        <li key={s.slug}>
          <Link href={`/${lang}/services/${s.slug}`}>
            <b>{s.name}</b>
            <span>{s.short}</span>
            <small>{t.pricing.from} <bdi>${s.from}</bdi></small>
            <Arrow />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Every service with its starting price, in the two halves of the business. */
export function Streams({ t, lang, services }: { t: Dict; lang: string; services: Service[] }) {
  const side = (k: Path) => (
    <div>
      <h3 className="h2">{k === "video" ? t.nav.video : t.nav.software}</h3>
      <p>{t.streams[k]}</p>
      <ul className="svc-list">
        {services.filter((s) => s.path === k).map((s) => (
          <li key={s.slug}><Link href={`/${lang}/services/${s.slug}`}><span>{s.name}</span><small>{t.pricing.from} <bdi>${s.from}</bdi></small><Arrow /></Link></li>
        ))}
      </ul>
      <Link className="text-link" href={`/${lang}/services/${k}`}>{k === "video" ? t.streams.allVideo : t.streams.allSoftware}</Link>
    </div>
  );
  return (
    <section className="light pad paths" id="services">
      <div className="wrap">
        <h2 className="display reveal">{t.streams.title}</h2>
        <div className="paths-cols">{side("video")}{side("software")}</div>
      </div>
    </section>
  );
}

/** Input, work, output for one service, carried by the three brand strokes. */
export function Example({ t, steps }: { t: Dict; steps: string[] }) {
  return (
    <section className="pad example">
      <div className="wrap">
        <h2 className="h2">{t.service.example}</h2>
        <div className="ex">
          <svg viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 26 C200 -6 360 70 600 40 S1000 4 1200 34" stroke="#dddfe0" />
            <path d="M0 44 C200 12 360 88 600 58 S1000 22 1200 52" stroke="#565d80" />
            <path d="M0 62 C200 30 360 106 600 76 S1000 40 1200 70" stroke="#a5a22a" />
          </svg>
          <ol>
            {steps.map((s, i) => <li key={s}><h3>{t.service.steps[i]}</h3><p>{s}</p></li>)}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Cta({ t, lang, service }: { t: Dict; lang: string; service?: string }) {
  return (
    <section className="cta">
      <div className="wrap cta-in">
        <h2 className="display">{t.cta.title}</h2>
        <div>
          <p>{t.cta.body}</p>
          <Link className="btn" href={`/${lang}/contact${service ? `?service=${service}` : ""}`}>{t.nav.start}</Link>
        </div>
      </div>
    </section>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Marketplace profiles, as plain links with the date someone last checked them. */
export function FindUs({ t, lang, site }: { t: Dict; lang: string; site: Site }) {
  const list = site.settings.profiles;
  if (!list.length) return null;
  return (
    <section className="pad"><div className="wrap"><h2 className="h2">{t.findUs.title}</h2>
      <ul className="find">{list.map((p) => (
        <li key={p.url}><a href={p.url} target="_blank" rel="noopener">{p.name}</a><p>{p.line}</p>{p.checked && <small>{t.findUs.checked} <time dateTime={p.checked}>{longDate(lang, p.checked)}</time></small>}</li>
      ))}</ul>
    </div></section>
  );
}

export function Footer({ t, lang, site, languages }: { t: Dict; lang: string; site: Site; languages: React.ReactNode }) {
  const { settings: s } = site;
  const link = (p: string, label: string) => <li key={p}><Link href={`/${lang}${p}`}>{label}</Link></li>;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <Mark className="footer-mark" />
            <Wordmark className="footer-name" />
            <p>{t.footer.line}</p>
          </div>
          <nav aria-label={t.nav.video}><h2>{t.nav.video}</h2><ul>{site.services.filter((x) => x.path === "video").map((x) => link(`/services/${x.slug}`, x.name))}</ul></nav>
          <nav aria-label={t.nav.software}><h2>{t.nav.software}</h2><ul>{site.services.filter((x) => x.path === "software").map((x) => link(`/services/${x.slug}`, x.name))}</ul></nav>
          <nav aria-label={t.footer.company}>
            <h2>{t.footer.company}</h2>
            <ul>
              {link("/work", t.nav.work)}
              {site.testimonials.length > 0 && link("/testimonials", t.nav.testimonials)}
              {link("/about", t.nav.about)}
              {link("/pricing", t.nav.pricing)}
              {site.hasPosts && link("/blog", t.nav.blog)}
              {link("/contact", t.nav.contact)}
            </ul>
            {(s.email || s.whatsapp || s.social.length > 0) && <h2>{t.footer.contact}</h2>}
            <ul>
              {s.email && <li><a href={`mailto:${s.email}`}>{s.email}</a></li>}
              {s.whatsapp && <li><a href={`https://wa.me/${s.whatsapp}`}>{t.whatsapp}</a></li>}
              {s.social.map((x) => <li key={x.url}><a href={x.url} rel="noopener">{x.name}</a></li>)}
            </ul>
          </nav>
        </div>
        <div className="footer-end">
          <small>TwinStream. {t.footer.rights}</small>
          <Link href={`/${lang}/privacy`}>{t.nav.privacy}</Link>
          {site.terms.length > 0 && <Link href={`/${lang}/terms`}>{t.nav.terms}</Link>}
          {languages}
        </div>
      </div>
    </footer>
  );
}
