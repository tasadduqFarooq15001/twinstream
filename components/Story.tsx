"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Dict } from "@/content/en";
import { createRibbons } from "@/lib/ribbons";
import { gsap } from "./motion";
import { Arrow } from "./Parts";

/** Must match the media query around ".story" in globals.css. */
const PINNED = "(prefers-reduced-motion: no-preference) and (min-height: 500px)";
const END = 9.4;
/** Where each part of the reel is settled, in timeline units. */
const stops = { social: 3.1, edit: 4.6, ads: 7.1 } as const;
const parts = ["social", "edit", "ads"] as const;

const FRAMES = 36;
const cuts = [0, 8, 16, 24, 31, 36]; // frames where the edit cuts to the next clip
const thumbs = [8, 12, 20, 28, 35];
const frame = (n: number) => `/media/cut/${String(n).padStart(2, "0")}.webp`;
const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

function dots(c: HTMLCanvasElement, p: number) {
  const W = c.clientWidth, H = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
  const g = c.getContext("2d")!;
  g.setTransform(d, 0, 0, d, 0, 0);
  g.clearRect(0, 0, W, H);
  const gap = W < 600 ? 27 : 38, cols = Math.floor(W / gap), rows = Math.floor(H / gap), max = Math.hypot(W, H) / 2;
  for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) {
    const px = (W - cols * gap) / 2 + x * gap, py = (H - rows * gap) / 2 + y * gap;
    const far = Math.hypot(px - W / 2, py - H / 2) / max;
    const rnd = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    const on = rnd > 0.45 ? Math.min(1, Math.max(0, (p * 1.35 - far) * 7)) : 0;
    g.beginPath();
    g.arc(px, py, 1.2 + on * (W < 600 ? 2.8 : 4), 0, 7);
    g.fillStyle = on > 0.02 ? `rgb(${Math.round(70 + 130 * on)} ${Math.round(72 + 120 * on)} ${Math.round(75 - 10 * on)})` : "#2c2e32";
    g.fill();
  }
}

const Line = ({ children, className }: { children: string; className?: string }) => <span className={`line ${className ?? ""}`}><span>{children} </span></span>;

/** The brand reel, played by scrolling: hook, social media, editing, ads, one team. */
export function Story({ t, lang }: { t: Dict; lang: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!, $ = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const stage = $(".story-stage"), canvas = $<HTMLCanvasElement>(".ribbon-canvas"), reach = $<HTMLCanvasElement>(".reach");
    const pinned = window.matchMedia(PINNED).matches;
    const ribbons = createRibbons(canvas);
    if (!ribbons) el.classList.add("no-gl");
    const s = { t: 0, show: pinned ? 0 : 1, dots: pinned ? 0 : 1 };
    const rows = [...el.querySelectorAll<HTMLElement>("[data-row]")];
    const rtl = document.documentElement.dir === "rtl";

    const measure = () => {
      const c = canvas.getBoundingClientRect(), band = c.width < 1.1 * c.height || window.innerWidth < 900;
      ribbons?.resize(band);
      // upright screens: the ribbons get the space under the text, so the two never meet
      const top = band ? $(".shot-hook .shot-copy").getBoundingClientRect().bottom - c.top + 8 : 0;
      ribbons?.region(top, c.height - top);
      const ends = rows.map((l) => { const b = l.getBoundingClientRect(); return rtl ? c.right - b.left : b.right - c.left; });
      if (pinned) ribbons?.rowsAt(rows.map((l) => { const b = l.getBoundingClientRect(); return b.top + b.height / 2 - c.top; }), Math.min(0.74, (Math.max(...ends) + (c.width < 700 ? 18 : 56)) / c.width));
      dots(reach, s.dots);
    };
    const draw = (ms: number) => {
      if (!ribbons) return;
      const n = s.t;
      if (n < 1.55) ribbons.pose("arch", "flow", part(n, 0.3, 1.1));
      else if (n < 2.15) ribbons.pose("flow", "off", part(n, 1.55, 2.15));
      else if (n > 3.2 && n < 4) ribbons.wipe(1, part(n, 3.2, 4));
      else if (n > 5.55 && n < 6.35) ribbons.wipe(2, part(n, 5.55, 6.35));
      else if (n > 7.35 && n < 8.1) ribbons.wipe(0, part(n, 7.35, 8.1));
      else if (n >= 8.1) ribbons.pose("rowsIn", "rows", part(n, 8.1, 8.75));
      else ribbons.pose("off", "off", 0);
      ribbons.draw(ms / 1000, s.show);
    };

    let raf = 0;
    const loop = (ms: number) => { draw(ms); raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && pinned) raf = requestAnimationFrame(loop);
    });
    const ro = new ResizeObserver(() => { measure(); draw(performance.now()); });
    io.observe(stage);
    ro.observe(stage);

    // the editing shot: real frames from the reel, loaded after the page itself
    const cut = $<HTMLCanvasElement>(".cut"), g = cut.getContext("2d", { alpha: false })!, frames: (ImageBitmap | undefined)[] = [];
    const clips = [...el.querySelectorAll<HTMLElement>(".clip")], head = $(".playhead"), e = { f: 0 };
    let live = true, last = -1, started = false;
    const paint = () => {
      const want = Math.min(FRAMES - 1, Math.floor(e.f * FRAMES));
      let n = -1;
      for (let d = 0; d < FRAMES && n < 0; d++) n = frames[want - d] ? want - d : frames[want + d] ? want + d : -1;
      if (n >= 0 && n !== last) { g.drawImage(frames[n]!, 0, 0, cut.width, cut.height); last = n; }
      head.style.left = `${e.f * 100}%`;
      clips.forEach((k, i) => k.classList.toggle("on", want >= cuts[i] && want < cuts[i + 1]));
    };
    const fetchFrames = async () => {
      if (started) return;
      started = true;
      const order = [...Array(FRAMES).keys()].sort((a, b) => (a % 4 ? 1 : 0) - (b % 4 ? 1 : 0) || a - b);
      const worker = async () => {
        for (let i = order.shift(); i !== undefined && live; i = order.shift()) {
          try {
            const bmp = await createImageBitmap(await (await fetch(frame(i + 1), { priority: "low" })).blob());
            if (!live) return bmp.close();
            frames[i] = bmp;
            last = -1;
            paint();
          } catch { /* the nearest loaded frame is shown instead */ }
        }
      };
      await Promise.all([worker(), worker(), worker()]);
    };

    const ctx = gsap.context(() => {
      if (!pinned) return;
      const waiting = getComputedStyle(document.querySelector(".loader")!).display !== "none" && performance.now() < 2500;
      gsap.to(s, { show: 1, duration: 1.5, delay: waiting ? 1.05 : 0.05, ease: "power2.inOut" });
      gsap.delayedCall(2.5, fetchFrames);

      const tabs = [...el.querySelectorAll<HTMLElement>(".story-nav button")];
      const spans = [[1.9, 3.5], [3.5, 5.85], [5.85, 7.7]];
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.4, onUpdate: () => fetchFrames() },
        onUpdate: () => tabs.forEach((b, i) => {
          b.style.setProperty("--done", String(part(s.t, spans[i][0], spans[i][1])));
          if (s.t >= spans[i][0] && s.t < spans[i][1]) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
        }),
      });
      const show = (q: string, at: number) => tl.set(q, { visibility: "visible" }, at);
      const hide = (q: string, at: number) => tl.set(q, { visibility: "hidden" }, at);
      const lines = (q: string) => `${q} .line > span`;
      const enter = (q: string, at: number) => tl.fromTo(lines(q), { yPercent: 135 }, { yPercent: 0, duration: 0.28, stagger: 0.07, ease: "power2.out" }, at);
      const leave = (q: string, at: number) => tl.to(lines(q), { yPercent: -135, duration: 0.22, stagger: 0.04, ease: "power2.in" }, at);
      const fade = (q: string, from: number, to: number, at: number, duration = 0.2) => tl.fromTo(q, { opacity: from }, { opacity: to, duration, immediateRender: false }, at);

      tl.to(s, { t: END, duration: END }, 0);
      // hook
      fade(".shot-hook .shot-more", 1, 0, 0.35);
      leave(".shot-hook", 0.42); hide(".shot-hook", 0.75);
      tl.fromTo(".split", { yPercent: 0 }, { yPercent: 101, duration: 0.25 }, 0.4); hide(".split", 0.66);
      show(".story-nav", 0.6); fade(".story-nav", 0, 1, 0.6);
      show(".shot-behind", 0.7); enter(".shot-behind", 0.72); leave(".shot-behind", 1.62); hide(".shot-behind", 1.95);
      // social media
      const title = (q: string, at: number, out: number) => {
        tl.set(`${q} .shot-more`, { opacity: 0 }, at - 0.1);
        enter(`${q} h2`, at);
        tl.fromTo(`${q} .rule`, { scaleX: 0 }, { scaleX: 1, duration: 0.2 }, at + 0.15);
        fade(`${q} .shot-more`, 0, 1, at + 0.22);
        leave(`${q} h2`, out); fade(`${q} .shot-more`, 1, 0, out); fade(`${q} .shot-art`, 1, 0, out + 0.08, 0.22);
        tl.to(`${q} .rule`, { scaleX: 0, duration: 0.15 }, out);
        hide(q, out + 0.36);
      };
      show(".shot-social", 1.95); title(".shot-social", 1.98, 3.36);
      tl.fromTo(".tile", { clipPath: "inset(50% 0% 50% 0%)", y: (i) => 24 + (i % 3) * 26 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.3, stagger: 0.035, ease: "power2.out" }, 2.05)
        .set(".tile.lead", { clipPath: "none" }, 2.7)
        .to(".tile:not(.lead) img", { opacity: 0.38, duration: 0.2 }, 2.72)
        .to(".tile.lead", { scale: 1.2, duration: 0.25, ease: "power2.out" }, 2.72)
        .fromTo(".tile.lead", { outlineColor: "rgb(221 223 224 / 0)" }, { outlineColor: "rgb(221 223 224 / 1)", duration: 0.2 }, 2.8)
        .fromTo(".posted", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.14 }, 2.95);
      // video editing
      show(".shot-edit", 3.68); title(".shot-edit", 3.74, 5.68);
      tl.fromTo(".viewer", { scale: 0.86, clipPath: "inset(22% 0% 22% 0%)" }, { scale: 1, clipPath: "inset(-6% -12% -6% -12%)", duration: 0.32, ease: "power2.out" }, 3.72)
        .fromTo(".timeline", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 3.88)
        .fromTo(".clip", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.2, stagger: 0.05 }, 3.9)
        .to(e, { f: 0.9999, duration: 1.5, onUpdate: paint }, 4.1);
      // paid ads
      show(".shot-ads", 6); title(".shot-ads", 6.08, 7.52);
      tl.fromTo(".ad-card", { y: 40, scale: 0.94 }, { y: 0, scale: 1, duration: 0.3, ease: "power2.out" }, 6.02)
        .to(s, { dots: 1, duration: 0.8, onUpdate: () => dots(reach, s.dots) }, 6.4);
      // one team
      show(".shot-team", 7.9); enter(".shot-team h2", 7.95);
      tl.fromTo("[data-row] > span", { yPercent: 135 }, { yPercent: 0, duration: 0.28, stagger: 0.1, ease: "power2.out" }, 8.15);
      paint();
    }, el);
    measure();
    draw(0);
    document.fonts.ready.then(() => { if (live) measure(); });

    return () => { live = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); ctx.revert(); ribbons?.destroy(); frames.forEach((f) => f?.close()); };
  }, []);

  const jump = (k: (typeof parts)[number]) => {
    const el = ref.current!, top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (stops[k] / END) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };
  const st = t.story;
  const copy = (k: (typeof parts)[number], href: string, cta: string) => (
    <div className="shot-copy">
      <h2 className="display">{st[k].title.map((l, i) => <Line key={l} className={i ? `tone-${k}` : ""}>{l}</Line>)}</h2>
      <i className={`rule tone-${k}`} />
      <div className="shot-more"><p>{st[k].line}</p><Link className="text-link" href={`/${lang}/services/${href}`}>{cta}</Link></div>
    </div>
  );

  return (
    <section ref={ref} className="story">
      <noscript><style>{`.story{height:auto!important}.story-stage{position:relative!important;height:auto!important;display:block!important}.shot{position:relative!important;visibility:visible!important}.story-nav{display:none!important}`}</style></noscript>
      <div className="story-stage">
        <div className="shot shot-hook wrap">
          <div className="shot-copy">
            <h1 className="display">{t.hero.one.map((l) => <Line key={l}>{l}</Line>)}</h1>
            <div className="shot-more"><p>{t.hero.sub}</p><Link className="btn" href={`/${lang}/contact`}>{t.nav.start}</Link></div>
          </div>
        </div>
        <div className="shot shot-behind wrap"><div className="shot-copy"><p className="display">{t.hero.two.map((l, i) => <Line key={l} className={i ? "tone-ads" : ""}>{l}</Line>)}</p></div></div>

        <div className="shot shot-social wrap">
          {copy("social", "social-media", t.posts.cta)}
          <div className="shot-art">
            <div className="grid9" aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => (
                <div key={i} className={i === 4 ? "tile lead" : "tile"}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/media/post-${i + 1}.webp`} alt="" width={274} height={290} loading="lazy" />
                  {i === 4 && <span className="posted"><svg viewBox="0 0 12 10" width="11" height="10"><path d="M1 5l3.4 3.4L11 1.4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>{t.posts.posted}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="shot shot-edit wrap">
          {copy("edit", "video", t.edit.cta)}
          <div className="shot-art" dir="ltr" aria-hidden="true">
            <div className="viewer">
              <div className="corners" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={frame(1)} alt="" width={426} height={754} loading="lazy" />
              <canvas className="cut" width={426} height={754} />
            </div>
            <div className="timeline">
              {thumbs.map((n, i) => <div key={n} className="clip" style={{ flexGrow: cuts[i + 1] - cuts[i], backgroundImage: `url(${frame(n)})` }} />)}
              <div className="playhead" />
            </div>
          </div>
        </div>

        <div className="shot shot-ads wrap">
          {copy("ads", "paid-ads", t.ads.cta)}
          <div className="shot-art" aria-hidden="true">
            <canvas className="reach" />
            <div className="ad-card">
              <span>{t.ads.sponsored}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/ad-product.webp" alt="" width={332} height={330} loading="lazy" />
              <b>{t.ads.shop}<i><Arrow /></i></b>
            </div>
          </div>
        </div>

        <div className="shot shot-team wrap">
          <h2 className="display tone-ads"><Line>{t.hero.team}</Line></h2>
          {t.hero.rows.map((r) => <p key={r}><span data-row className="line"><span>{r}</span></span></p>)}
        </div>

        <canvas className="ribbon-canvas" aria-hidden="true" />

        <nav className="split" aria-label={t.nav.services}>
          <Link href={`/${lang}/services/video`}><b>{t.nav.video}</b><span>{t.hero.videoLine}</span><Arrow /></Link>
          <Link href={`/${lang}/services/software`}><b>{t.nav.software}</b><span>{t.hero.softwareLine}</span><Arrow /></Link>
        </nav>
        <nav className="story-nav" aria-label={st.parts}>
          <div className="wrap">
            {parts.map((k) => <button key={k} type="button" onClick={() => jump(k)}>{st[k].title.join(" ")}</button>)}
            <a href="#services">{st.skip}</a>
          </div>
        </nav>
      </div>
    </section>
  );
}
