import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSite } from "./site";
import { en, type Dict } from "@/content/en";
import { ur } from "@/content/ur";
import { ar } from "@/content/ar";

export const locales = ["en", "ur", "ar"] as const;
export type Locale = (typeof locales)[number];
export const localeNames: Record<Locale, string> = { en: "English", ur: "اردو", ar: "العربية" };

const dicts: Record<Locale, Dict> = { en, ur, ar };
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const dirOf = (l: Locale) => (l === "en" ? "ltr" : "rtl");

export async function load(params: Promise<{ lang: string }>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return { lang, ...(await getSite(lang, dicts[lang])) };
}

export function pageMeta(lang: Locale, path: string, title: string, description: string, image = "/brand/social.png"): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}${path}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])), "x-default": `/en${path}` },
    },
    openGraph: { title, description, url: `/${lang}${path}`, siteName: "TwinStream", images: [image] },
    twitter: { card: "summary_large_image" },
  };
}
