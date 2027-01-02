import type { Lang } from "@/lib/i18n";
import LangLink from "./LangLink";
import ToolsBar from "./ToolsBar";
import type { ToolId } from "@/lib/tools/catalog";

/** Header of the pages outside the showroom: brand, language and the tools bar. */
export default function SiteHeader({ lang, other, current }: { lang: Lang; other: string; current?: ToolId }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-3 pt-3 pb-1">
        <a href={lang === "en" ? "/" : "/pt"} className="flex items-center gap-2 font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={26} height={26} />
          <span>Frame<span className="brand-text">Stage</span></span>
        </a>
        <LangLink href={other} className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300 hover:border-white/30">{lang === "en" ? "Português" : "English"}</LangLink>
      </div>
      <ToolsBar lang={lang} current={current} />
    </header>
  );
}
