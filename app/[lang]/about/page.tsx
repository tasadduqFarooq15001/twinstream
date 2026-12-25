import Link from "next/link";
import { Arrow, Cta, PageHead, Process } from "@/components/Parts";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  const { lang, t } = await load(params);
  return pageMeta(lang, "/about", t.nav.about, t.about.body[0]);
}

export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang, t, site } = await load(params);
  const [first, ...rest] = t.about.body;
  return (
    <>
      <PageHead title={t.about.title} intro={first} pose="wave" />
      <section className="light pad"><div className="wrap prose">{rest.map((p) => <p key={p}>{p}</p>)}</div></section>
      <section className="streams halves">
        {(["video", "software"] as const).map((k) => (
          <Link key={k} href={`/${lang}/services/${k}`} className="stream stream-dark"><span className="stream-in"><b className="h2">{t.hubs[k].title}</b><span>{t.streams[k]}</span><Arrow /></span></Link>
        ))}
      </section>
      {site.team.length > 0 && (
        <section className="pad"><div className="wrap"><h2 className="h2">{t.about.team}</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <ul className="team">{site.team.map((m) => <li key={m.name}>{m.photo && <img src={m.photo} alt="" loading="lazy" />}<b>{m.name}</b><span>{m.role}</span></li>)}</ul>
        </div></section>
      )}
      <section className="light pad"><div className="wrap"><Process t={t} /></div></section>
      <Cta t={t} lang={lang} />
    </>
  );
}