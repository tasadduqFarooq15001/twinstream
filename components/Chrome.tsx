"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import type { Dict } from "@/content/en";
import type { Path } from "@/lib/types";
import { Mark, Wordmark } from "./Logo";
import { gsap, reducedMotion, ScrollTrigger } from "./motion";

const names = { en: "English", ur: "اردو", ar: "العربية" };
export type NavService = { slug: string; path: Path; name: string };
type NavProps = { t: Dict["nav"]; lang: string; services: NavService[]; contact: { whatsapp: string; email: string; whatsappLabel: string }; allLabels: Record<Path, string> };

/** The footer copy is a plain group, so the page has one language landmark. */
export function Languages({ lang, label, group }: { lang: string; label: string; group?: boolean }) {
  const rest = usePathname().replace(/^\/(en|ur|ar)/, ""), Tag = group ? "div" : "nav";
  return (
    <Tag className="langs" role={group ? "group" : undefined} aria-label={label}>
      {Object.entries(names).map(([k, v]) => (
        // full load on purpose: language changes direction and fonts
        <a key={k} href={`/${k}${rest}`} lang={k} hrefLang={k} aria-current={k === lang ? "true" : undefined}>{v}</a>
      ))}
    </Tag>
  );
}

function ServiceGroups({ t, lang, services, allLabels, path, onPick }: Omit<NavProps, "contact"> & { path: string; onPick: () => void }) {
  return (["video", "software"] as const).map((k) => (
    <div key={k} className={`group group-${k}`}>
      <p className="group-name">{k === "video" ? t.video : t.software}</p>
      <ul>
        {services.filter((s) => s.path === k).map((s) => {
          const href = `/${lang}/services/${s.slug}`;
          return <li key={s.slug}><Link href={href} onClick={onPick} aria-current={path === href ? "page" : undefined}>{s.name}</Link></li>;
        })}
        <li><Link className="group-all" href={`/${lang}/services/${k}`} onClick={onPick} aria-current={path === `/${lang}/services/${k}` ? "page" : undefined}>{allLabels[k]}</Link></li>
      </ul>
    </div>
  ));
}

export function Header(props: NavProps) {
  const { t, lang, contact } = props;
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const drop = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const at = (p: string) => path === `/${lang}${p}` || path.startsWith(`/${lang}${p}/`);

  // Services panel: Escape, outside click and leaving with Tab all close it.
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    const away = (e: Event) => { if (!drop.current?.contains(e.target as Node) && !trigger.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away); };
  }, [open]);

  // Phone menu: the back button closes it instead of leaving the page.
  const showMenu = () => {
    dialog.current?.showModal();
    // after the menu is on screen: a history entry makes the router do work
    requestAnimationFrame(() => setTimeout(() => { if (dialog.current?.open) history.pushState({ ...history.state, tsMenu: true }, ""); }));
  };
  const hideMenu = () => { if (history.state?.tsMenu) history.back(); else dialog.current?.close(); };
  useEffect(() => {
    const pop = () => dialog.current?.close();
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  const picked = () => { setOpen(false); dialog.current?.close(); };

  const pages = [["/work", t.work], ["/about", t.about], ["/contact", t.contact]] as const;
  return (
    <>
      <header className="header">
        <div className="wrap header-in">
          <Link href={`/${lang}`} className="brand" aria-label={t.home}>
            <Mark className="brand-mark" />
            <Wordmark className="brand-name" />
          </Link>
          <nav className="main-nav" aria-label={t.menu}>
            <button ref={trigger} type="button" className={at("/services") ? "here" : undefined} aria-expanded={open} aria-controls="services-panel" onClick={() => setOpen((o) => !o)} onKeyDown={(e) => { if (open && e.key === "Tab" && !e.shiftKey) { e.preventDefault(); drop.current?.querySelector("a")?.focus(); } }}>
              {t.services}
              <svg viewBox="0 0 12 8" width="11" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
            </button>
            {pages.map(([p, label]) => <Link key={p} href={`/${lang}${p}`} aria-current={at(p) ? "page" : undefined}>{label}</Link>)}
          </nav>
          <Languages lang={lang} label={t.language} />
          <Link href={`/${lang}/contact`} className="btn btn-small">{t.start}</Link>
          <button type="button" className="menu-btn" onClick={showMenu}>{t.menu}</button>
        </div>
        <div ref={drop} id="services-panel" className="drop" hidden={!open}>
          <div className="wrap drop-in"><ServiceGroups {...props} path={path} onPick={picked} /></div>
        </div>
      </header>

      <div className="thumbbar">
        <button type="button" onClick={showMenu}>{t.menu}</button>
        <Link href={`/${lang}/contact`}>{t.start}</Link>
      </div>

      <dialog ref={dialog} className="sheet" aria-label={t.menu} onCancel={(e) => { e.preventDefault(); hideMenu(); }}>
        <div className="sheet-top"><Mark className="brand-mark" /><button type="button" onClick={hideMenu}>{t.close}</button></div>
        <div className="sheet-body">
          <nav aria-label={t.menu}>
            <div className="sheet-pages">
              {[...pages, ["/pricing", t.pricing] as const].map(([p, label]) => <Link key={p} href={`/${lang}${p}`} onClick={picked} aria-current={at(p) ? "page" : undefined}>{label}</Link>)}
            </div>
            <ServiceGroups {...props} path={path} onPick={picked} />
          </nav>
          <div className="sheet-contact">
            {contact.whatsapp && <a href={`https://wa.me/${contact.whatsapp}`}>{contact.whatsappLabel}</a>}
            {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
          </div>
          <Languages lang={lang} label={t.language} />
        </div>
        <Link href={`/${lang}/contact`} className="btn sheet-cta" onClick={picked}>{t.start}</Link>
      </dialog>
    </>
  );
}

export function SmoothScroll() {
  useEffect(() => {
    // Clipped or far-off images can stay blank on a fast scroll; fetch them once the page is idle.
    const warm = () => document.querySelectorAll<HTMLImageElement>("img[loading=lazy]").forEach((i) => { i.loading = "eager"; });
    const t = window.setTimeout(() => (document.readyState === "complete" ? warm() : window.addEventListener("load", warm, { once: true })), 1800);
    return () => { clearTimeout(t); window.removeEventListener("load", warm); };
  }, []);
  useEffect(() => {
    if (reducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const lenis = new Lenis({ lerp: 0.14, anchors: true, prevent: (n) => !!n.closest?.("dialog,[data-free-scroll]") });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (s: number) => lenis.raf(s * 1000);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
  return null;
}

export function WhatsApp({ number, label, text }: { number: string; label: string; text: string }) {
  const path = usePathname();
  if (!number || path.endsWith("/contact")) return null;
  return <a className="wa" href={`https://wa.me/${number}?text=${encodeURIComponent(`${text} ${path}`)}`} target="_blank" rel="noopener noreferrer">{label}</a>;
}
