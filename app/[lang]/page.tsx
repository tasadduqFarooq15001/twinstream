import Link from "next/link";
import { Mark, Wordmark } from "@/components/Logo";
import { Process } from "@/components/Parts";
import { RibbonCanvas } from "@/components/RibbonCanvas";
import { AdsScene, EditScene, PostsScene, SoftwareScene } from "@/components/Scenes";
import { Testimonials, WorkGrid } from "@/components/Work";
import { services, testimonials } from "@/content/site";
import { load, pageMeta } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang, t } = await load(params);
  return { ...pageMeta(lang, "", t.meta.title, t.meta.description), title: { absolute: t.meta.title } };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang, t } = await load(params);
  const lines = (l: string[]) => l.map((x) => <span key={x} className="line"><span>{x} </span></span>);
  return (
    <>
      <section className="hero" data-scene>
        <div className="hero-stage">
          <RibbonCanvas scene="hero" />
          <div className="hero-copy wrap">
            <div className="hero-heads">
              <h1 className="display h-one">{lines(t.hero.one)}</h1>
              <p className="display h-two">{lines(t.hero.two)}</p>
            </div>
            <p className="hero-sub">{t.hero.sub}</p>
          </div>
          <nav className="split" aria-label={t.paths.title}>
            <Link href={`/${lang}/services/video`}><b>{t.nav.video}</b><span>{t.hero.videoLine}</span></Link>
            <Link href={`/${lang}/services/software`}><b>{t.nav.software}</b><span>{t.hero.softwareLine}</span></Link>
          </nav>
        </div>
      </section>

      <section className="paths light">
        <div className="wrap">
          <h2 className="display">{t.paths.title}</h2>
          <div className="paths-cols">
            {(["video", "software"] as const).map((k) => (
              <div key={k}>
                <h3><Link href={`/${lang}/services/${k}`}>{k === "video" ? t.nav.video : t.nav.software}</Link></h3>
                <ul className="svc-list">
                  {services.filter((s) => s.path === k).map((s) => (
                    <li key={s.slug}><Link href={`/${lang}/services/${s.slug}`}><span>{t.services[s.slug].name}</span><small>{t.paths.from} <bdi>${s.from}</bdi></small></Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <EditScene t={t} lang={lang} />
      <PostsScene t={t} lang={lang} />
      <AdsScene t={t} lang={lang} />
      <SoftwareScene t={t} lang={lang} />

      <section className="light pad">
        <div className="wrap">
          <div className="row-head"><h2 className="display">{t.work.title}</h2><Link className="text-link" href={`/${lang}/work`}>{t.work.view}</Link></div>
          <p className="lede">{t.work.intro}</p>
          <WorkGrid t={t} lang={lang} />
        </div>
      </section>

      <section className="pad">
        <div className="wrap">
          <h2 className="display">{t.testimonials.title}</h2>
          <p className="lede">{t.testimonials.intro}</p>
          <Testimonials t={t} items={testimonials} />
        </div>
      </section>

      <section className="light pad"><div className="wrap"><Process t={t} /></div></section>

      <section className="closing" data-scene>
        <RibbonCanvas scene="closing" />
        <div className="closing-in">
          <div data-logo-target className="closing-mark"><Mark /></div>
          <div className="closing-name"><Wordmark /></div>
          <h2>{t.closing.title}</h2>
          <p>{t.closing.body}</p>
          <Link className="btn" href={`/${lang}/contact`}>{t.nav.start}</Link>
        </div>
      </section>
    </>
  );
}