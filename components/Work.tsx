"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/content/en";
import { projects, type Project, type Testimonial } from "@/content/site";
import { reducedMotion } from "./motion";

export function WorkCard({ p, t, lang }: { p: Project; t: Dict; lang: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const copy = t.projects[p.slug];
  useEffect(() => {
    // touch screens have no hover, so preview while the card is in view
    if (reducedMotion() || window.matchMedia("(hover: hover)").matches) return;
    const v = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.6 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const play = () => { if (!reducedMotion()) ref.current?.play().catch(() => {}); };
  return (
    <Link href={`/${lang}/work/${p.slug}`} className={`card card-${p.slug}`} onMouseEnter={play} onFocus={play} onMouseLeave={() => ref.current?.pause()} onBlur={() => ref.current?.pause()}>
      <div className="card-media" style={{ aspectRatio: p.ratio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.poster} alt="" loading="lazy" />
        <video ref={ref} src={p.video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      </div>
      <div className="card-text">
        <h3>{copy.title}</h3>
        <p>{t.services[p.service].name} <span>{p.concept ? t.work.concept : t.work.own}</span></p>
      </div>
    </Link>
  );
}

export function WorkGrid({ t, lang, filters = false }: { t: Dict; lang: string; filters?: boolean }) {
  const [f, setF] = useState<"all" | "video" | "software">("all");
  const list = projects.filter((p) => f === "all" || p.kind === f);
  return (
    <>
      {filters && (
        <div className="filters">
          {(["all", "video", "software"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)}>{t.work[k]}</button>
          ))}
        </div>
      )}
      <div aria-live="polite">
        {list.length ? (
          <div className="work-grid">{list.map((p) => <WorkCard key={p.slug} p={p} t={t} lang={lang} />)}</div>
        ) : (
          <div className="empty">
            <p>{t.work.empty}</p>
            <Link className="btn" href={`/${lang}/contact`}>{t.nav.start}</Link>
          </div>
        )}
      </div>
    </>
  );
}

function Clip({ v, t }: { v?: Testimonial; t: Dict }) {
  if (!v)
    return (
      <div className="slot">
        <div className="corners" />
        <p>{t.testimonials.soon}</p>
      </div>
    );
  const solo = (e: React.SyntheticEvent<HTMLVideoElement>) =>
    document.querySelectorAll<HTMLVideoElement>(".said video").forEach((o) => { if (o !== e.currentTarget) o.pause(); });
  return (
    <figure className="said">
      <video src={v.video} poster={v.poster} controls playsInline preload="none" onPlay={solo} aria-label={`${v.client}, ${v.company}`}>
        <track kind="captions" src={v.captions} default />
      </video>
      <blockquote>{v.quote}</blockquote>
      <figcaption>{v.client}, {v.role}, {v.company}, {v.country}</figcaption>
      <details><summary>{t.testimonials.transcript}</summary><p>{v.transcript}</p></details>
    </figure>
  );
}

export function Testimonials({ t, items }: { t: Dict; items: Testimonial[] }) {
  const [first, ...rest] = items;
  const row = rest.length ? rest : items.length ? [] : [undefined, undefined, undefined, undefined];
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  return (
    <div className="testi">
      <div className="testi-main"><Clip v={first} t={t} /></div>
      {row.length > 0 && (
        <div
          ref={track}
          className="testi-row"
          tabIndex={0}
          role="region"
          aria-label={`${t.testimonials.title}. ${t.testimonials.hint}`}
          onPointerDown={(e) => { if (e.pointerType === "mouse" && !(e.target as Element).closest("video,summary")) { drag.current = { x: e.clientX, left: track.current!.scrollLeft }; e.currentTarget.setPointerCapture(e.pointerId); } }}
          onPointerMove={(e) => { if (drag.current) track.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x); }}
          onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
        >
          {row.map((v, i) => <Clip key={v?.video ?? i} v={v} t={t} />)}
        </div>
      )}
    </div>
  );
}
