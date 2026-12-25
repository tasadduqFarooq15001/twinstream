import type { Metadata, Viewport } from "next";
import { Mona_Sans, Noto_Nastaliq_Urdu, Readex_Pro } from "next/font/google";
import Link from "next/link";
import { Header, SmoothScroll, WhatsApp } from "@/components/Chrome";
import { Loader, LogoDefs, Mark } from "@/components/Logo";
import { RefreshOnFonts } from "@/components/Scenes";
import { site, siteUrl } from "@/content/site";
import { dirOf, load, locales } from "@/lib/i18n";
import "../globals.css";

const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mona" });
const readex = Readex_Pro({ subsets: ["arabic"], variable: "--font-readex", preload: false });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], variable: "--font-nastaliq", preload: false });

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { t } = await load(params);
  return { metadataBase: new URL(siteUrl), title: { default: t.meta.title, template: "%s | TwinStream" }, description: t.meta.description, manifest: "/manifest.webmanifest" };
}

// Marks the session before first paint, so the opening animation shows once.
const once = `try{if(sessionStorage.getItem("ts-open"))document.documentElement.classList.add("seen");else sessionStorage.setItem("ts-open","1")}catch(e){}`;

export default async function Layout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang, t } = await load(params);
  const org = { "@context": "https://schema.org", "@type": "Organization", name: site.name, url: siteUrl, logo: `${siteUrl}/brand/logo.svg`, areaServed: ["GB", "US", "EU", "AU"] };
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${mona.variable} ${readex.variable} ${nastaliq.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: once }} />
      </head>
      <body>
        <a className="skip" href="#main">{t.nav.skip}</a>
        <LogoDefs />
        <Loader />
        <Header t={t.nav} lang={lang} />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="footer">
          <div className="wrap footer-in">
            <Mark className="footer-mark" />
            <p>{t.footer.line}</p>
            <nav aria-label={site.name}>
              <Link href={`/${lang}/services/video`}>{t.nav.video}</Link>
              <Link href={`/${lang}/services/software`}>{t.nav.software}</Link>
              <Link href={`/${lang}/work`}>{t.nav.work}</Link>
              <Link href={`/${lang}/testimonials`}>{t.nav.testimonials}</Link>
              <Link href={`/${lang}/pricing`}>{t.nav.pricing}</Link>
              <Link href={`/${lang}/about`}>{t.nav.about}</Link>
              <Link href={`/${lang}/contact`}>{t.nav.contact}</Link>
              <Link href={`/${lang}/privacy`}>{t.nav.privacy}</Link>
            </nav>
            <small>TwinStream. {t.footer.rights}</small>
          </div>
        </footer>
        <WhatsApp label={t.whatsapp} text={t.whatsappText} />
        <SmoothScroll />
        <RefreshOnFonts />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}