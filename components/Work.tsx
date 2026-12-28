"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dict } from "@/content/en";
import type { Project, Testimonial } from "@/lib/types";
import { reducedMotion } from "./motion";

type T = Pick<Dict, "work" | "nav" | "testimonials">;
export type Card = Pick<Project, "slug" | "title" | "kind" | "ratio" | "label" | "poster" | "posterAlt" | "video" | "industry"> & { serviceName: string };

export function WorkCard({ p, t, lang, first }: { p: Card; t: T; lang: string; first?: boolean }) {
  const [w, h] = p.ratio.split("/").map(Number);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    // touch screens have no hover, so preview while the card is in view
    const v = ref.current;
    if (!v || reducedMotion() || window.matchMedia("(hover: hover)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.6 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const play = () => { if (!reducedMotion()) ref.current?.play().catch(() => {}); };
  const stop = () => ref.current?.pause();
  return (
    <Link href={`/${lang}/work/${p.slug}`} className="card" onMouseEnter={play} onFocus={play} onMouseLeave={stop} onBlur={stop}>
      <div className="card-media" style={{ aspectRatio: p.ratio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.poster} alt={p.posterAlt ?? ""} width={w * 80} height={h * 80} loading={first ? "eager" : "lazy"} />
        {p.video && <video ref={ref} src={p.video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />}
      </div>
      <div className="card-text">
        <h3>{p.title}</h3>
        <p>{p.serviceName}<span>{p.label === "own" ? t.work.own : p.label === "concept" ? t.work.concept : p.industry}</span></p>
        <span className="card-go">{t.work.open}</span>
      </div>
    </Link>
  );
}

export function WorkGrid({ items, t, lang, filters = false }: { items: Card[]; t: T; lang: string; filters?: boolean }) {
  const [kind, setKind] = useState("");
  const [ratio, setRatio] = useState("");
  const [industry, setIndustry] = useState("");
  const uniq = (k: "ratio" | "industry") => [...new Set(items.map((p) => p[k]).filter((v): v is string => !!v))];
  const ratios = useMemo(() => uniq("ratio"), [items]); // eslint-disable-line react-hooks/exhaustive-deps
  const industries = useMemo(() => uniq("industry"), [items]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = items.filter((p) => (!kind || p.kind === kind) && (!ratio || p.ratio === ratio) && (!industry || p.industry === industry));
  const noSoftware = kind === "software" && !items.some((p) => p.kind === "software");
  const clear = () => { setKind(""); setRatio(""); setIndustry(""); };
  const cards = list.map((p, i) => <WorkCard key={p.slug} p={p} t={t} lang={lang} first={filters && i < 2} />);
  if (!filters) return <div className="work-grid">{cards}</div>;
  return (
    <>
      <div className="filters">
        <div role="group" aria-label={t.nav.work}>
          {(["", "video", "software"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{t.work[k || "all"]}</button>
          ))}
        </div>
        {ratios.length > 1 && (
          <label>{t.work.format}
            <select value={ratio} onChange={(e) => setRatio(e.target.value)}>
              <option value="">{t.work.any}</option>
              {ratios.map((r) => <option key={r} value={r}>{r.replaceAll(" ", "").replace("/", ":")}</option>)}
            </select>
          </label>
        )}
        {industries.length > 1 && (
          <label>{t.work.industry}
            <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
              <option value="">{t.work.any}</option>
              {industries.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
        )}
      </div>
      <div aria-live="polite">
        {list.length ? <div className={list.length === 4 ? "work-grid" : "work-wall"}>{cards}</div> : (
          <div className="empty">
            <p>{noSoftware ? t.work.empty : t.work.none}</p>
            {noSoftware ? <Link className="btn" href={`/${lang}/contact`}>{t.nav.start}</Link> : <button type="button" className="btn btn-line" onClick={clear}>{t.work.clear}</button>}
          </div>
        )}
      </div>
    </>
  );
}

/** Raw footage against the final edit, with a keyboard-friendly slider. */
export function Compare({ before, after, ratio, t }: { before: string; after: string; ratio: string; t: T }) {
  const [x, setX] = useState(50);
  const media = (src: string) => (/\.(mp4|webm|mov)(\?|$)/i.test(src)
    ? <video src={src} muted loop playsInline autoPlay preload="metadata" />
    // eslint-disable-next-line @next/next/no-img-element
    : <img src={src} alt="" />);
  return (
    <div className="compare" dir="ltr" style={{ aspectRatio: ratio }}>
      <div>{media(after)}</div>
      <div style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>{media(before)}</div>
      <span className="compare-line" style={{ left: `${x}%` }} />
      <b>{t.work.before}</b><b>{t.work.after}</b>
      <input type="range" min={0} max={100} value={x} onChange={(e) => setX(+e.target.value)} aria-label={t.work.compare} />
    </div>
  );
}

function Clip({ v, t }: { v?: Testimonial; t: T }) {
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
      {v.video ? (
        <video src={v.video} poster={v.poster} controls playsInline preload="none" onPlay={solo} aria-label={`${v.client}${v.company ? `, ${v.company}` : ""}`}>
          {v.captions && <track kind="captions" src={v.captions} default />}
        </video>
      ) : v.embed ? <iframe src={v.embed} title={v.client} loading="lazy" allow="fullscreen; picture-in-picture" /> : null}
      <blockquote>{v.quote}</blockquote>
      <figcaption>{[v.client, v.role, v.company, v.country].filter(Boolean).join(", ")}</figcaption>
      {v.transcript && <details><summary>{t.testimonials.transcript}</summary><p>{v.transcript}</p></details>}
    </figure>
  );
}

/** With no testimonials this shows reserved frames, which pages only render during development. */
export function Testimonials({ t, items }: { t: T; items: Testimonial[] }) {
  const main = items.find((i) => i.featured) ?? items[0];
  const rest = items.filter((i) => i !== main);
  const row: (Testimonial | undefined)[] = items.length ? rest : [undefined, undefined, undefined];
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  return (
    <div className="testi">
      <div className="testi-main"><Clip v={main} t={t} /></div>
      {row.length > 0 && (
        <div
          ref={track}
          className="testi-row"
          tabIndex={0}
          role="region"
          aria-label={`${t.testimonials.title}. ${t.testimonials.hint}`}
          onPointerDown={(e) => { if (e.pointerType === "mouse" && !(e.target as Element).closest("video,summary,iframe")) { drag.current = { x: e.clientX, left: track.current!.scrollLeft }; e.currentTarget.setPointerCapture(e.pointerId); } }}
          onPointerMove={(e) => { if (drag.current) track.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x); }}
          onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
        >
          {row.map((v, i) => <Clip key={v?.id ?? i} v={v} t={t} />)}
        </div>
      )}
    </div>
  );
}
