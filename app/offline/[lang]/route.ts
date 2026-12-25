import { ar } from "@/content/ar";
import { en } from "@/content/en";
import { ur } from "@/content/ur";

const all = { en, ur, ar };
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(all).map((lang) => ({ lang }));

/** Shown by public/sw.js without a connection, so everything it needs is inside it. */
export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as keyof typeof all, t = all[lang].offline;
  return new Response(
    `<!doctype html><html lang="${lang}" dir="${lang === "en" ? "ltr" : "rtl"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${t.title} | TwinStream</title>
<style>body{margin:0;min-height:100svh;display:grid;align-content:center;justify-items:start;gap:20px;padding:0 max(20px,6vw);background:#000;color:#f2f2f2;font:400 1.15rem/1.7 Montserrat,"Segoe UI",Tahoma,sans-serif}h1{font-size:clamp(2.2rem,7vw,4.5rem);line-height:1.25;margin:0}p{margin:0}button{font:600 1rem/1.6 inherit;font-family:inherit;min-height:52px;padding:0 26px;border:0;background:#c9ccd1;color:#000;cursor:pointer}button:focus-visible{outline:3px solid #a5a22a;outline-offset:3px}</style>
<h1>${t.title}</h1><p>${t.body}</p><button onclick="location.reload()">${t.retry}</button></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}
