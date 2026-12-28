"use client";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dict } from "@/content/en";
import { channelOf } from "@/lib/channel";

type Tawk = Record<string, unknown> & {
  onLoad?: () => void; onChatMinimized?: () => void; onChatEnded?: () => void; onUnreadCountChanged?: (n: number) => void;
  hideWidget?: () => void; showWidget?: () => void; maximize?: () => void; addEvent?: (name: string, data: Record<string, string>, done: () => void) => void;
};
declare global {
  interface Window { Tawk_API?: Tawk; dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; plausible?: (name: string) => void }
}
const KEY = "ts-consent";
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const add = (src: string, data: Record<string, string> = {}) => new Promise<void>((ok, fail) => {
  const s = Object.assign(document.createElement("script"), { src, async: true, onload: () => ok(), onerror: () => { s.remove(); fail(); } });
  Object.assign(s.dataset, data);
  document.head.append(s);
});

/** Counted by whichever statistics tool is switched on. */
type Event = "generate_lead" | "whatsapp_click" | "call_click" | "email_click" | "ai_visit";
export const track = (event: Event) => { window.gtag?.("event", event); window.plausible?.(event); };

/** One event per visit that began in an AI assistant. Its own channel in the reports. */
function countAi() {
  try {
    const [from, , tags] = JSON.parse(sessionStorage.getItem("ts-from") ?? "[]");
    if (channelOf(from ?? "", tags ?? "", location.hostname) === "AI" && !sessionStorage.getItem("ts-ai")) { sessionStorage.setItem("ts-ai", "1"); track("ai_visit"); }
  } catch { /* storage is blocked */ }
}

type Props = { tawk: string; ga: string; plausible: string; chat: string; chatFailed: string; consent: Dict["consent"] };

/** Live chat, statistics and the cookie question. Nothing here renders or loads until an ID is set in the CMS. */
export function Tools({ tawk, ga, plausible, chat, chatFailed, consent }: Props) {
  const path = usePathname();
  const [ready, setReady] = useState(false); // page is idle and the opening film is not on screen
  const [ask, setAsk] = useState(false);
  const [talking, setTalking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [unread, setUnread] = useState(0);
  const chatLoad = useRef<Promise<void> | null>(null);
  const wanted = useRef(false);

  const loadChat = useCallback(() => {
    chatLoad.current ??= new Promise<void>((ok, fail) => {
      const api: Tawk = (window.Tawk_API ??= {});
      const rest = () => { setTalking(false); api.hideWidget?.(); };
      api.onLoad = () => { if (!wanted.current) api.hideWidget?.(); ok(); };
      api.onChatMinimized = rest;
      api.onUnreadCountChanged = setUnread;
      add(`https://embed.tawk.to/${tawk}`).catch(() => { chatLoad.current = null; fail(); });
    });
    return chatLoad.current;
  }, [tawk]);
  const allowAll = useCallback(() => {
    if (tawk) loadChat().catch(() => {});
    if (ga && !window.gtag) {
      window.dataLayer = [];
      // gtag reads the arguments object itself, not an array
      // eslint-disable-next-line prefer-rest-params
      window.gtag = function () { window.dataLayer!.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", ga);
      countAi();
      add(`https://www.googletagmanager.com/gtag/js?id=${ga}`).catch(() => {});
    }
  }, [tawk, ga, loadChat]);

  // After the page is usable: statistics without cookies, then whatever was already allowed.
  useEffect(() => {
    if (!tawk && !ga && !plausible) return;
    const start = () => {
      if (plausible && !document.querySelector("script[data-domain]")) add("https://plausible.io/js/script.js", { domain: plausible }).then(countAi, () => {});
      if (saved() === "yes") allowAll();
      else if (saved() === null && (tawk || ga)) setAsk(true);
    };
    let t = 0;
    const wait = () => { t = window.setTimeout(start, 2500); };
    if (document.readyState === "complete") wait(); else window.addEventListener("load", wait, { once: true });
    const again = () => setAsk(true);
    window.addEventListener("ts-consent", again);
    return () => { clearTimeout(t); window.removeEventListener("load", wait); window.removeEventListener("ts-consent", again); };
  }, [tawk, ga, plausible, allowAll]);

  // Stay out of the way while the opening film is on screen.
  useEffect(() => {
    const film = document.querySelector(".story");
    if (!film) { const t = window.setTimeout(() => setReady(true), 1800); return () => clearTimeout(t); }
    const io = new IntersectionObserver(([e]) => setReady(!e.isIntersecting), { rootMargin: "0px 0px -40% 0px" });
    io.observe(film);
    return () => io.disconnect();
  }, [path]);
  // Clicks on WhatsApp, phone and email links, on every page.
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const h = (e.target as Element).closest?.("a")?.href ?? "";
      if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h)) track("whatsapp_click"); else if (h.startsWith("tel:")) track("call_click"); else if (h.startsWith("mailto:")) track("email_click");
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);
  // Lets the person answering the chat see where the visitor is.
  useEffect(() => { window.Tawk_API?.addEvent?.("page", { path }, () => {}); }, [path]);

  if (!tawk && !ga) return null;
  const answer = (v: "yes" | "no") => {
    const before = saved();
    try { localStorage.setItem(KEY, v); } catch { /* asked again next time */ }
    setAsk(false);
    if (v === "yes") allowAll();
    else if (before === "yes") {
      // taken back: drop the statistics cookies and reload without the tools
      document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((c) => /^(_ga|twk_)/.test(c)).forEach((c) => {
        for (const d of ["", `;domain=${location.hostname}`, `;domain=.${location.hostname.replace(/^www\./, "")}`]) document.cookie = `${c}=;max-age=0;path=/${d}`;
      });
      location.reload();
    }
  };
  const talk = async () => {
    wanted.current = true; setTalking(true); setFailed(false);
    try { await loadChat(); window.Tawk_API?.showWidget?.(); window.Tawk_API?.maximize?.(); setUnread(0); }
    catch { setTalking(false); setFailed(true); }
    finally { wanted.current = false; }
  };
  return (
    <>
      {tawk && ready && !talking && !ask && (
        <button type="button" className="chat-open" onClick={talk}>{chat}{unread > 0 && ` (${unread})`}</button>
      )}
      {failed && <p className="chat-failed" role="alert">{chatFailed}</p>}
      {ask && ready && (
        <section className="consent" aria-label={consent.title}>
          <p>{consent.text}</p>
          <div><button type="button" onClick={() => answer("no")}>{consent.no}</button><button type="button" onClick={() => answer("yes")}>{consent.yes}</button></div>
        </section>
      )}
    </>
  );
}

export const ConsentButton = ({ label }: { label: string }) => <button type="button" className="btn btn-line" onClick={() => window.dispatchEvent(new Event("ts-consent"))}>{label}</button>;

/** Lets the site show its own page when there is no connection. */
export function Offline() {
  useEffect(() => { if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {}); }, []);
  return null;
}
