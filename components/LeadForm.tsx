"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/content/en";
import type { Path, Settings } from "@/lib/types";
import type { NavService } from "./Chrome";
import { track } from "./Tools";

type Values = { path: Path | ""; service: string; budget: string; timeline: string; name: string; email: string; details: string; link: string; website: string };
const blank: Values = { path: "", service: "", budget: "", timeline: "", name: "", email: "", details: "", link: "", website: "" };
type Errors = Partial<Record<keyof Values, string>>;

type Props = { t: Pick<Dict, "contact" | "nav" | "work">; lang: string; services: NavService[]; settings: Pick<Settings, "calendar"> };

export function LeadForm({ t, lang, services, settings }: Props) {
  const c = t.contact;
  const [step, setStep] = useState(0);
  const [v, setV] = useState<Values>(blank);
  const [err, setErr] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "failed" | "rate">("idle");
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    // ?service=slug arrives from service pages
    const s = services.find((x) => x.slug === new URLSearchParams(location.search).get("service"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (s) { setV((o) => ({ ...o, path: s.path, service: s.slug })); setStep(2); }
  }, [services]);
  useEffect(() => { if (moved.current) head.current?.focus(); }, [step, status]);

  const set = (k: keyof Values, val: string) => {
    setV((o) => ({ ...o, [k]: val, ...(k === "path" && o.path !== val ? { service: "" } : {}) }));
    setErr((o) => ({ ...o, [k]: undefined }));
  };
  const check = (): Errors => {
    const e: Errors = {};
    if (step === 0 && !v.path) e.path = c.errChoose;
    if (step === 1 && !v.service) e.service = c.errChoose;
    if (step === 2) { if (!v.budget) e.budget = c.errChoose; if (!v.timeline) e.timeline = c.errChoose; }
    if (step === 3) {
      if (!v.name.trim()) e.name = c.errName;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = c.errEmail;
      if (v.details.trim().length < 10) e.details = c.errDetails;
      if (v.link && !/^https?:\/\/\S+\.\S+/.test(v.link.trim())) e.link = c.errLink;
    }
    return e;
  };
  const go = (n: number) => { moved.current = true; setStep(n); };
  const submit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const e = check();
    setErr(e);
    const bad = Object.keys(e)[0];
    if (bad) { form.querySelector<HTMLElement>(`[name="${bad}"]`)?.focus(); return; }
    if (step < 3) return go(step + 1);
    setStatus("sending");
    let from: string[] = [];
    try { from = JSON.parse(sessionStorage.getItem("ts-from") ?? "[]"); } catch { /* storage is blocked */ }
    const clip = (i: number, n: number) => String(from[i] ?? "").slice(0, n);
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...v, lang, source: clip(0, 500), landing: clip(1, 300), campaign: clip(2, 500) }) });
      moved.current = true;
      if (r.ok) track("generate_lead");
      setStatus(r.ok ? "done" : r.status === 429 ? "rate" : "failed");
    } catch { setStatus("failed"); }
  };

  if (status === "done")
    return <div className="form-done" role="status"><h2 ref={head} tabIndex={-1} className="h2">{c.doneTitle}</h2><p>{c.doneBody}</p>
      <div className="form-actions">
        {settings.calendar && <a className="btn" href={settings.calendar}>{c.book}</a>}
        <Link className="btn btn-line" href={`/${lang}/work`}>{t.nav.work}</Link>
      </div>
    </div>;

  const Choice = ({ name, options, label }: { name: "path" | "service" | "budget" | "timeline"; options: [string, string, string?][]; label: string }) => (
    <fieldset aria-describedby={err[name] ? `e-${name}` : undefined}>
      <legend className={step < 2 ? "sr-only" : ""}>{label}</legend>
      <div className="choices">
        {options.map(([val, text, note]) => (
          <label key={val} className={note ? "choice choice-big" : "choice"}>
            <input type="radio" name={name} value={val} checked={v[name] === val} onChange={() => set(name, val)} />
            <span><b>{text}</b>{note && <small>{note}</small>}</span>
          </label>
        ))}
      </div>
      {err[name] && <p className="err" id={`e-${name}`} role="alert">{err[name]}</p>}
    </fieldset>
  );
  const field = (name: "name" | "email" | "details" | "link", label: string, props: Record<string, string>) => {
    const shared = { id: `f-${name}`, name, value: v[name], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(name, e.target.value), "aria-invalid": !!err[name], "aria-describedby": err[name] ? `e-${name}` : undefined, ...props };
    return (
      <div className="field">
        <label htmlFor={`f-${name}`}>{label}</label>
        {name === "details" ? <textarea rows={5} maxLength={4000} {...shared} /> : <input maxLength={300} {...shared} />}
        {err[name] && <p className="err" id={`e-${name}`} role="alert">{err[name]}</p>}
      </div>
    );
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <p className="form-step">{c.step} {step + 1} {c.of} 4</p>
      <div className="form-bar" aria-hidden="true"><i style={{ transform: `scaleX(${(step + 1) / 4})` }} /></div>
      <h2 ref={head} tabIndex={-1} className="h2">{[c.q1, c.q2, c.q3, c.q4][step]}</h2>
      {step === 0 && Choice({ name: "path", label: c.q1, options: [["video", t.nav.video, c.pathVideo], ["software", t.nav.software, c.pathSoftware]] })}
      {step === 1 && Choice({ name: "service", label: c.q2, options: [...services.filter((s) => s.path === v.path).map((s) => [s.slug, s.name] as [string, string]), ["unsure", c.unsure]] })}
      {step === 2 && (<>
        {Choice({ name: "budget", label: c.budget, options: c.budgets.map((b, i) => [String(i), b]) })}
        {Choice({ name: "timeline", label: c.timeline, options: c.timelines.map((b, i) => [String(i), b]) })}
      </>)}
      {step === 3 && (<>
        {field("name", c.name, { autoComplete: "name" })}
        {field("email", c.email, { type: "email", autoComplete: "email", dir: "ltr" })}
        {field("details", c.details, {})}
        {field("link", c.link, { type: "url", inputMode: "url", dir: "ltr" })}
        <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} /></label></div>
        <p className="note">{c.privacy}</p>
      </>)}
      {(status === "failed" || status === "rate") && <p className="err" role="alert">{status === "rate" ? c.errRate : c.errSend}</p>}
      <div className="form-actions">
        {step > 0 && <button type="button" className="btn btn-line" onClick={() => go(step - 1)}>{c.back}</button>}
        <button type="submit" className="btn" disabled={status === "sending"}>{step < 3 ? c.next : status === "sending" ? c.sending : c.send}</button>
      </div>
    </form>
  );
}
