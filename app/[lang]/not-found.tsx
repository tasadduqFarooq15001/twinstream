"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ar } from "@/content/ar";
import { en } from "@/content/en";
import { ur } from "@/content/ur";

const copy = { en: en.notFound, ur: ur.notFound, ar: ar.notFound };

export default function NotFound() {
  const { lang } = useParams<{ lang: string }>();
  const key = lang === "ur" || lang === "ar" ? lang : "en";
  const c = copy[key];
  return (
    <section className="page-head"><div className="wrap"><h1 className="display">{c.title}</h1><p className="lede">{c.body}</p><Link className="btn" href={`/${key}`}>{c.cta}</Link></div></section>
  );
}