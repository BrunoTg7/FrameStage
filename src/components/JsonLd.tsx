import { dictionaries, type Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";

export default function JsonLd({ lang }: { lang: Lang }) {
  const t = dictionaries[lang];
  const url = new URL(lang === "en" ? "/" : "/pt", SITE_URL).href;
  const data = [
    { "@context": "https://schema.org", "@type": "WebApplication", name: "FrameStage", url, inLanguage: lang === "en" ? "en" : "pt-BR", applicationCategory: "DeveloperApplication", operatingSystem: "Web", description: t.sub, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
