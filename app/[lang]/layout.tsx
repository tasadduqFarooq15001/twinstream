import type { Metadata, Viewport } from "next";
import { Montserrat, Noto_Nastaliq_Urdu, Readex_Pro } from "next/font/google";
import { Header, Languages, SmoothScroll, WhatsApp } from "@/components/Chrome";
import { Loader, LogoDefs } from "@/components/Logo";
import { Footer } from "@/components/Parts";
import { Offline, Tools } from "@/components/Tools";
import { RefreshOnFonts } from "@/components/Scenes";
import { siteUrl } from "@/content/site";
import { dirOf, load, locales } from "@/lib/i18n";
import { isDraft } from "@/lib/site";
import "../globals.css";

// the typeface of the reel and of the line in the logo
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-latin" });
const readex = Readex_Pro({ subsets: ["arabic"], variable: "--font-readex", preload: false });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--font-nastaliq", preload: false });

export const generateStaticParams = () => locales.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark", viewportFit: "cover" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { t, site: { settings: s } } = await load(params);
  return { ...((s.google || s.bing) && { verification: { ...(s.google && { google: s.google }), ...(s.bing && { other: { "msvalidate.01": s.bing } }) } }), metadataBase: new URL(siteUrl), title: { default: t.meta.title, template: "%s | TwinStream" }, description: t.meta.description, manifest: "/manifest.webmanifest" };
}

// Marks the session before first paint, so the opening animation shows once.
// Also keeps how the visit began, which is sent only if the project form is.
const once = `try{if(sessionStorage.getItem("ts-open"))document.documentElement.classList.add("seen");else{sessionStorage.setItem("ts-open","1");sessionStorage.setItem("ts-from",JSON.stringify([document.referrer,location.pathname,location.search]))}}catch(e){}`;

export default async function Layout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang, t, site } = await load(params);
  const { settings } = site;
  const org = {
    "@context": "https://schema.org", "@type": "Organization", "@id": `${siteUrl}/#org`, name: "TwinStream", description: t.facts, url: siteUrl, logo: `${siteUrl}/brand/logo.svg`, areaServed: ["GB", "US", "EU", "AU"],
    ...(settings.email && { email: settings.email }), ...(settings.social.length && { sameAs: settings.social.map((s) => s.url) }),
  };
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${montserrat.variable} ${readex.variable} ${nastaliq.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: once }} />
      </head>
      <body>
        <a className="skip" href="#main">{t.nav.skip}</a>
        <LogoDefs />
        <Loader />
        <Header
          t={t.nav}
          lang={lang}
          services={site.services.map(({ slug, path, name }) => ({ slug, path, name }))}
          contact={{ whatsapp: settings.whatsapp, email: settings.email, whatsappLabel: t.whatsapp }}
          allLabels={{ video: t.streams.allVideo, software: t.streams.allSoftware }}
        />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer t={t} lang={lang} site={site} languages={<Languages lang={lang} label={t.nav.language} group />} />
        <WhatsApp number={settings.whatsapp} label={t.whatsapp} text={t.whatsappText} />
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        {(await isDraft()) && <a className="preview-exit" href="/api/preview/exit">Preview: leave</a>}
        <Tools tawk={settings.tawk} ga={settings.ga} plausible={settings.plausible} chat={t.chat} chatFailed={t.chatFailed} consent={t.consent} />
        <Offline />
        <SmoothScroll />
        <RefreshOnFonts />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}