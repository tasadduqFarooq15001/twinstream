"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import type { Dict } from "@/content/en";
import { site } from "@/content/site";
import { Mark, Wordmark } from "./Logo";
import { gsap, reducedMotion, ScrollTrigger } from "./motion";

const names = { en: "English", ur: "اردو", ar: "العربية" };

function Languages({ lang, label }: { lang: string; label: string }) {
  const rest = usePathname().replace(/^\/(en|ur|ar)/, "");
  return (
    <nav className="langs" aria-label={label}>
      {Object.entries(names).map(([k, v]) => (
        // full load on purpose: language changes direction and fonts
        <a key={k} href={`/${k}${rest}`} lang={k} hrefLang={k} aria-current={k === lang ? "true" : undefined}>{v}</a>
      ))}
    </nav>
  );
}

export function Header({ t, lang }: { t: Dict["nav"]; lang: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const links = [
    [`/${lang}/services/video`, t.video],
    [`/${lang}/services/software`, t.software],
    [`/${lang}/work`, t.work],
    [`/${lang}/pricing`, t.pricing],
    [`/${lang}/about`, t.about],
  ];
  useEffect(() => { dialog.current?.close(); }, [path]);
  const items = links.map(([href, label]) => (
    <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => dialog.current?.close()}>{label}</Link>
  ));
  return (
    <>
      <header className="header">
        <Link href={`/${lang}`} className="brand" aria-label={t.home}>
          <Mark className="brand-mark" />
          <Wordmark className="brand-name" />
        </Link>
        <nav className="main-nav" aria-label={t.menu}>{items}</nav>
        <div className="header-end">
          <Languages lang={lang} label={t.language} />
          <Link href={`/${lang}/contact`} className="btn btn-small">{t.start}</Link>
        </div>
      </header>
      <div className="thumbbar">
        <button type="button" onClick={() => dialog.current?.showModal()}>{t.menu}</button>
        <Link href={`/${lang}/contact`}>{t.start}</Link>
      </div>
      <dialog ref={dialog} className="sheet" aria-label={t.menu}>
        <nav aria-label={t.menu}>{items}
          <Link href={`/${lang}/testimonials`} onClick={() => dialog.current?.close()}>{t.testimonials}</Link>
        </nav>
        <Languages lang={lang} label={t.language} />
        <button type="button" onClick={() => dialog.current?.close()}>{t.close}</button>
      </dialog>
    </>
  );
}

export function SmoothScroll() {
  useEffect(() => {
    if (reducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const lenis = new Lenis({ lerp: 0.14, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (s: number) => lenis.raf(s * 1000);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  return null;
}

export function WhatsApp({ label, text }: { label: string; text: string }) {
  const path = usePathname();
  if (!site.whatsapp) return null;
  return <a className="wa" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`${text} ${path}`)}`} target="_blank" rel="noopener noreferrer">{label}</a>;
}
