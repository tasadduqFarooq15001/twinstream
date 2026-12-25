import Link from "next/link";
import type { Dict } from "@/content/en";
import { services, type Path } from "@/content/site";

export function Process({ t }: { t: Dict }) {
  return (
    <>
      <h2 className="display">{t.process.title}</h2>
      <ol className="steps">
        {t.process.steps.map((s) => (
          <li key={s.t}><h3>{s.t}</h3><p>{s.d}</p></li>
        ))}
      </ol>
    </>
  );
}

export function ServiceRows({ t, lang, path }: { t: Dict; lang: string; path: Path }) {
  return (
    <ul className="rows">
      {services.filter((s) => s.path === path).map((s) => (
        <li key={s.slug}>
          <Link href={`/${lang}/services/${s.slug}`}>
            <b>{t.services[s.slug].name}</b>
            <span>{t.services[s.slug].short}</span>
            <small>{t.pricing.from} <bdi>${s.from}</bdi></small>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Cta({ t, lang, service }: { t: Dict; lang: string; service?: string }) {
  return (
    <section className="cta">
      <div className="wrap">
        <h2 className="display">{t.closing.title}</h2>
        <p>{t.closing.body}</p>
        <Link className="btn" href={`/${lang}/contact${service ? `?service=${service}` : ""}`}>{service ? t.service.startThis : t.nav.start}</Link>
      </div>
    </section>
  );
}