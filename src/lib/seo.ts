import type { Metadata } from "next";
import type { Lang } from "./i18n";
import { ADSENSE_CLIENT } from "./site";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? (host ? `https://${host}` : "http://localhost:3000");

export function pageMetadata(lang: Lang): Metadata {
  const title = lang === "en"
    ? "Responsive Design Tester: Mobile, Tablet, Desktop | FrameStage"
    : "Teste de Responsividade Online: Celular, Tablet e PC | FrameStage";
  const description = lang === "en"
    ? "Free responsive design test: see your website on iPhone, Android, iPad, Full HD and ultrawide screens. Paste the URL and compare."
    : "Teste de responsividade grátis: veja seu site no iPhone, Android, iPad, Full HD e ultrawide. Cole a URL e compare as telas.";
  const path = lang === "en" ? "/" : "/pt";
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: lang === "en"
      ? ["responsive design tester", "responsive website test", "test website on mobile", "screen size simulator", "website viewport checker"]
      : ["teste de responsividade", "testar site no celular", "simulador de telas", "site responsivo", "testar resolução de site"],
    alternates: { canonical: path, languages: { en: "/", "pt-BR": "/pt", "x-default": "/" } },
    openGraph: { title, description, url: path, siteName: "FrameStage", type: "website", locale: lang === "en" ? "en_US" : "pt_BR", images: ["/og.jpg"] },
    twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
    icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
    manifest: "/manifest.webmanifest",
    verification: { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION },
    // Lets AdSense verify the domain without loading its script
    ...(ADSENSE_CLIENT && { other: { "google-adsense-account": ADSENSE_CLIENT } }),
  };
}

/** Metadata for inner pages: own canonical, language pair and social card. */
export function docMetadata(lang: Lang, title: string, description: string, en: string, pt: string): Metadata {
  const path = lang === "en" ? en : pt;
  const full = `${title} — FrameStage`;
  return {
    title: full,
    description,
    alternates: { canonical: path, languages: { en, "pt-BR": pt, "x-default": en } },
    openGraph: { title: full, description, url: path, siteName: "FrameStage", type: "article", locale: lang === "en" ? "en_US" : "pt_BR", images: ["/og.jpg"] },
  };
}
