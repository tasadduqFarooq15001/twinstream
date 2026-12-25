"use client";
import Link from "next/link";
import { useRef } from "react";
import type { Dict } from "@/content/en";
import { gsap, ScrollTrigger, useScene } from "./motion";

type Props = { t: Dict; lang: string };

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
