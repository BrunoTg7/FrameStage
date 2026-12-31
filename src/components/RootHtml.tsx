import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@/app/globals.css";
import Script from "next/script";
import Footer from "./Footer";
import { MotionConfig } from "./Motion";
import { GA4_ID } from "@/lib/site";

export default function RootHtml({ lang, children }: { lang: string; children: React.ReactNode }) {
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body className="font-sans antialiased">
        <MotionConfig>{children}</MotionConfig>
        <Footer lang={lang === "en" ? "en" : "pt"} />
        {GA4_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">{`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA4_ID}');
            `}</Script>
          </>
        )}
      </body>
    </html>
  );
}
