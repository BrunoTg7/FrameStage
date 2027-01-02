import VisitCounter from "./VisitCounter";

export default function Footer({ lang }: { lang: string }) {
  const en = lang === "en";
  const links = en
    ? [["/tools", "Free tools"], ["/advertise", "Advertise"], ["/guide", "Guide"], ["/privacy", "Privacy"], ["/terms", "Terms"]]
    : [["/pt/ferramentas", "Ferramentas"], ["/pt/anuncie", "Anuncie"], ["/pt/guia", "Guia"], ["/pt/privacidade", "Privacidade"], ["/pt/termos", "Termos"]];
  return (
    <footer className="site-footer mt-8 border-t border-white/10 bg-gradient-to-b from-transparent to-white/[0.03]">
      <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-4 px-4 py-5 sm:flex-row sm:justify-between">
        <a href={en ? "/" : "/pt"} className="flex items-center gap-2 text-sm font-extrabold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={24} height={24} />
          <span>Frame<span className="brand-text">Stage</span></span>
        </a>
        <nav aria-label={en ? "Footer" : "Rodapé"} className="flex flex-wrap justify-center gap-1 text-xs text-zinc-400">
          {links.map(([href, label]) => (
            <a key={href} href={href} className="rounded-full border border-white/10 px-3 py-1.5 hover:border-cyan-400/50 hover:text-white">{label}</a>
          ))}
        </nav>
        <div className="flex flex-wrap items-center justify-center gap-x-3 text-[11px] text-zinc-500">
          <p>© {new Date().getFullYear()} FrameStage</p>
          <VisitCounter lang={lang} />
        </div>
      </div>
    </footer>
  );
}
