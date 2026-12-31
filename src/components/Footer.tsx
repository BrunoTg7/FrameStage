import VisitCounter from "./VisitCounter";

export default function Footer({ lang }: { lang: string }) {
  const links = lang === "en"
    ? [["/advertise", "Advertise"], ["/guide", "Guide"], ["/privacy", "Privacy"], ["/terms", "Terms"]]
    : [["/pt/anuncie", "Anuncie"], ["/pt/guia", "Guia"], ["/pt/privacidade", "Privacidade"], ["/pt/termos", "Termos"]];
  return (
    <footer className="border-t border-white/10 px-4 pt-8 pb-20 min-[1440px]:pb-8 text-center text-sm text-zinc-500">
      {links.map(([href, label]) => <a key={href} href={href} className="mx-3 hover:text-white">{label}</a>)}
      <p className="mt-3 text-xs">© 2026 FrameStage. {lang === "en" ? "All rights reserved." : "Todos os direitos reservados."}</p>
      <VisitCounter lang={lang} />
    </footer>
  );
}
