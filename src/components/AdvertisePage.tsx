import { EMAIL, WHATSAPP } from "@/lib/site";
import ContactForm from "./ContactForm";
import DocPage from "./DocPage";
import OwnAd from "./OwnAd";

const doc = {
  pt: { title: "Anuncie no FrameStage", sections: [["Fale com quem cria sites", "Mostre seu produto em foto ou vídeo para pessoas que estão testando sites: desenvolvedores, designers e donos de negócios. Envie sua proposta pelo formulário e combinamos formato, período e valor."] as [string, string]] },
  en: { title: "Advertise on FrameStage", sections: [["Reach people who build websites", "Show your product in image or video to people testing their sites: developers, designers and business owners. Send a message and we will agree on format, period and price."] as [string, string]] },
};

export default function AdvertisePage({ lang }: { lang: "en" | "pt" }) {
  return (
    <DocPage doc={doc[lang]} lang={lang} other={lang === "en" ? "/pt/anuncie" : "/advertise"}>
      <ContactForm lang={lang} />
      <p className="mt-4 flex flex-wrap gap-4 text-sm text-cyan-300">
        {EMAIL && <a href={`mailto:${EMAIL}`} className="underline">{EMAIL}</a>}
        {WHATSAPP && <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="underline">WhatsApp</a>}
      </p>
      <OwnAd place="advertise" lang={lang} />
    </DocPage>
  );
}