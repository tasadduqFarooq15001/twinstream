"use client";
import Link from "next/link";
import { useRef } from "react";
import type { Dict } from "@/content/en";
import { gsap, ScrollTrigger, useScene } from "./motion";

type Props = { t: Dict; lang: string };

const FRAMES = 72;
const cuts = [0, 0.225, 0.415, 0.61, 0.785, 1]; // where the reel's own scenes change
const thumbs = [6, 22, 36, 54, 72];
const frame = (n: number) => `/media/seq/${String(n).padStart(3, "0")}.webp`;

/** Clipped images never count as visible, so lazy loading stalls. Load them a screen or two early. */
function warm(el: HTMLElement) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    el.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
    io.disconnect();
  }, { rootMargin: "200% 0px" });
  io.observe(el);
  return () => io.disconnect();
}

/** Pinned scene: scroll moves the playhead through our own reel. */
export function EditScene({ t, lang }: Props) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, (el) => {
    const canvas = el.querySelector<HTMLCanvasElement>(".cut")!;
    const g = canvas.getContext("2d", { alpha: false })!;
    const line = el.querySelector<HTMLElement>(".wipe")!;
    const head = el.querySelector<HTMLElement>(".playhead")!;
    const track = head.parentElement!;
    const clips = [...el.querySelectorAll<HTMLElement>(".clip")];
    const small = window.innerWidth < 760;
    const step = small ? 2 : 1; // phones use every second frame, at a smaller size
    canvas.width = small ? 420 : 640;
    canvas.height = small ? 513 : 782;
    const frames: (ImageBitmap | undefined)[] = [];
    const s = { p: 0 };
    let last = "", live = true, on = -1, vw = canvas.clientWidth, tw = track.clientWidth;

    const nearest = (want: number) => {
      for (let d = 0; d < FRAMES; d++) {
        if (frames[want - d]) return want - d;
        if (frames[want + d]) return want + d;
      }
      return -1;
    };
    const paint = () => {
      const n = nearest(Math.round((s.p * (FRAMES - 1)) / step) * step);
      let c = 0;
      while (c < 4 && s.p >= cuts[c + 1]) c++;
      const local = (s.p - cuts[c]) / (cuts[c + 1] - cuts[c]);
      const w = Math.min(1, Math.max(0, (local - 0.1) / 0.55));
      const key = `${n}:${w.toFixed(3)}`;
      if (n >= 0 && key !== last) {
        const W = canvas.width, H = canvas.height, x = Math.round(w * W);
        g.drawImage(frames[n]!, 0, 0, W, H);
        if (x < W) {
          // ungraded side: no color, lifted blacks
          g.globalCompositeOperation = "saturation";
          g.fillStyle = "#808080";
          g.fillRect(x, 0, W - x, H);
          g.globalCompositeOperation = "source-over";
          g.fillStyle = "rgb(128 128 128 / 0.42)";
          g.fillRect(x, 0, W - x, H);
        }
        last = key;
      }
      line.style.transform = `translateX(${w * vw}px)`;
      line.style.opacity = w > 0 && w < 1 ? "1" : "0";
      head.style.transform = `translateX(${s.p * tw}px)`;
      if (c !== on) { clips.forEach((k, i) => k.classList.toggle("on", i === c)); on = c; }
    };
    const fetchAll = async () => {
      // coarse pass first so scrubbing works before everything has loaded
      const order = [...Array(FRAMES).keys()].filter((i) => i % step === 0).sort((x, y) => (x % 6 ? 1 : 0) - (y % 6 ? 1 : 0) || x - y);
      const worker = async () => {
        for (let i = order.shift(); i !== undefined && live; i = order.shift()) {
          try {
            const blob = await (await fetch(frame(i + 1))).blob();
            const bmp = await createImageBitmap(blob, { resizeWidth: canvas.width, resizeHeight: canvas.height });
            if (!live) return bmp.close();
            frames[i] = bmp;
            if (Math.abs(i - s.p * FRAMES) < 7) paint();
          } catch { /* the nearest loaded frame is shown instead */ }
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
    };
    const ro = new ResizeObserver(() => { vw = canvas.clientWidth; tw = track.clientWidth; paint(); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fetchAll(); io.disconnect(); } }, { rootMargin: "120% 0px" });
    io.observe(el);
    gsap.to(s, { p: 1, ease: "none", onUpdate: paint, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.3 } });
    el.classList.add("live");
    return () => { live = false; io.disconnect(); ro.disconnect(); frames.forEach((f) => f?.close()); el.classList.remove("live"); };
  });

  return (
    <section ref={ref} className="edit">
      <div className="edit-stage wrap">
        <div className="edit-copy">
          <h2 className="display">{t.edit.title.map((l) => <span key={l} className="block">{l}</span>)}</h2>
          <p>{t.edit.body}</p>
          <Link className="text-link" href={`/${lang}/services/video`}>{t.edit.cta}</Link>
        </div>
        <div className="viewer" dir="ltr">
          <div className="corners" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={frame(6)} alt="" width={640} height={782} loading="lazy" />
          <canvas className="cut" aria-hidden="true" />
          <div className="wipe" />
        </div>
        <div className="timeline" dir="ltr" aria-hidden="true">
          {t.edit.clips.map((c, i) => (
            <div key={c} className="clip" style={{ flexGrow: cuts[i + 1] - cuts[i], backgroundImage: `url(${frame(thumbs[i])})` }}>
              <span>{c}</span>
            </div>
          ))}
          <div className="playhead" />
        </div>
      </div>
    </section>
  );
}

export function PostsScene({ t, lang }: Props) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, (el) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el.querySelector(".grid9"), start: "top 95%", end: "center 48%", scrub: 0.5 } });
    tl.from(".tile", { clipPath: "inset(50% 0% 50% 0%)", y: (i) => [70, 20, 110][i % 3], duration: 0.6, stagger: { each: 0.05, from: "edges" }, ease: "power2.out" })
      .to(".tile:not(.lead)", { opacity: 0.45, duration: 0.3 })
      .fromTo(".tile.lead", { scale: 1 }, { scale: 1.22, duration: 0.3, ease: "power2.out" }, "<")
      .from(".posted", { opacity: 0, y: 14, duration: 0.15 });
    return warm(el);
  });
  return (
    <section ref={ref} className="posts light">
      <div className="wrap posts-in">
        <div className="grid9" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className={i === 4 ? "tile lead" : "tile"}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/post-${i + 1}.webp`} alt="" width={274} height={290} loading="lazy" />
              {i === 4 && <span className="posted">{t.posts.posted}</span>}
            </div>
          ))}
        </div>
        <div className="scene-copy">
          <h2 className="h2">{t.posts.title}</h2>
          <p>{t.posts.body}</p>
          <Link className="text-link" href={`/${lang}/services/social-media`}>{t.posts.cta}</Link>
        </div>
      </div>
    </section>
  );
}

export function AdsScene({ t, lang }: Props) {
  const ref = useRef<HTMLElement>(null);
  const draw = (c: HTMLCanvasElement, p: number) => {
    const W = c.clientWidth, H = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
    const g = c.getContext("2d")!;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, W, H);
    const gap = W < 600 ? 26 : 38, cols = Math.floor(W / gap), rows = Math.floor(H / gap), max = Math.hypot(W, H) / 2;
    for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) {
      const px = (W - cols * gap) / 2 + x * gap, py = (H - rows * gap) / 2 + y * gap;
      const far = Math.hypot(px - W / 2, py - H / 2) / max;
      const rnd = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      const on = rnd > 0.48 ? Math.min(1, Math.max(0, (p * 1.35 - far) * 7)) : 0;
      g.beginPath();
      g.arc(px, py, 1.2 + on * (W < 600 ? 2.6 : 3.8), 0, 7);
      g.fillStyle = on > 0.02 ? `rgb(${Math.round(90 + 98 * on)} ${Math.round(92 + 89 * on)} ${Math.round(95 + 5 * on)})` : "#3c3e42";
      g.fill();
    }
  };
  useScene(ref, (el) => {
    const c = el.querySelector("canvas")!, s = { p: 0 };
    const paint = () => draw(c, s.p);
    gsap.to(s, { p: 1, ease: "none", onUpdate: paint, scrollTrigger: { trigger: c, start: "top 70%", end: "bottom 75%", scrub: 0.5, onRefresh: paint } });
    paint();
    return warm(el);
  });
  return (
    <section ref={ref} className="ads">
      <div className="wrap scene-copy ads-copy">
        <h2 className="display">{t.ads.title}</h2>
        <div>
          <p>{t.ads.body}</p>
          <Link className="text-link" href={`/${lang}/services/paid-ads`}>{t.ads.cta}</Link>
        </div>
      </div>
      <div className="reach" aria-hidden="true">
        <canvas />
        <div className="ad-card">
          <span>{t.ads.sponsored}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/ad-product.webp" alt="" width={332} height={330} loading="lazy" />
          <b>{t.ads.shop}</b>
        </div>
      </div>
    </section>
  );
}

const strands = [
  ["#dddfe0", 0],
  ["#565d80", 22],
  ["#a5a22a", 44],
] as const;

/** The software scene: one request carried through three systems by the brand strokes. */
export function SoftwareScene({ t, lang }: Props) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, (el) => {
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el.querySelector(".flow"), start: "top 72%", end: "bottom 80%", scrub: 0.5 } });
    tl.fromTo(".strand", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, stagger: 0.06 }, 0);
    el.querySelectorAll(".flow-step").forEach((n, i) => tl.from(n, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.18, ease: "power2.out" }, [0, 0.4, 0.86][i]));
  });
  return (
    <section ref={ref} className="soft">
      <div className="wrap soft-in">
        <div className="scene-copy">
          <h2 className="h2">{t.software.title}</h2>
          <p>{t.software.body}</p>
          <Link className="text-link" href={`/${lang}/services/software`}>{t.software.cta}</Link>
        </div>
        <figure className="flow">
          <svg viewBox="0 0 600 720" preserveAspectRatio="none" aria-hidden="true">
            {strands.map(([c, o]) => (
              <path key={c} className="strand" pathLength={1} d={`M${70 + o} 62 C${70 + o} 260 ${500 + o * 0.6} 170 ${500 + o * 0.6} 350 S${120 + o} 490 ${120 + o} 625`} fill="none" stroke={c} strokeWidth="15" />
            ))}
          </svg>
          <ol>
            {t.software.steps.map((s) => (
              <li key={s.who} className="flow-step">
                <small>{s.who}</small>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <figcaption>{t.software.example}</figcaption>
        </figure>
      </div>
    </section>
  );
}

/** Ribbons elsewhere are drawn on canvas; re-measure once fonts change the layout. */
export function RefreshOnFonts() {
  const ref = useRef<HTMLSpanElement>(null);
  useScene(ref, () => {
    let live = true;
    document.fonts.ready.then(() => { if (live) ScrollTrigger.refresh(); });
    return () => { live = false; };
  });
  return <span ref={ref} hidden />;
}
