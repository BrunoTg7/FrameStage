"use client";
import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { basePath, showroomTools, toolPath, tools, type ToolId } from "@/lib/tools/catalog";

export const pill = "flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold text-zinc-400 hover:bg-white/5 hover:text-white aria-selected:bg-white/10 aria-selected:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-white";

/**
 * The one menu of the site: every tool in a single row, moved by finger or by the arrows.
 * The showroom passes its own tabs and export button in place of the first links.
 */
export default function ToolsBar({ lang, current, children }: { lang: Lang; current?: ToolId; children?: React.ReactNode }) {
  const row = useRef<HTMLElement>(null);
  const [more, setMore] = useState({ left: false, right: false });

  useEffect(() => {
    const el = row.current!;
    const update = () => setMore({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
    // Bring the open tool into view without moving the page.
    const active = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (active) el.scrollLeft = active.offsetLeft - el.clientWidth / 2 + active.offsetWidth / 2;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [current]);

  const move = (side: 1 | -1) => row.current?.scrollBy({ left: side * row.current.clientWidth * 0.7, behavior: "smooth" });
  const arrow = (side: 1 | -1, on: boolean, label: string) => (
    <button type="button" onClick={() => move(side)} aria-label={label} disabled={!on} className="hidden size-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-200 hover:bg-white/10 disabled:invisible sm:flex">
      {side < 0 ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
    </button>
  );
  // On phones, a faded edge shows there is more to swipe to.
  const fade = more.right ? (more.left ? "[mask-image:linear-gradient(90deg,transparent,#000_24px,#000_calc(100%-32px),transparent)]" : "[mask-image:linear-gradient(90deg,#000_calc(100%-32px),transparent)]") : more.left ? "[mask-image:linear-gradient(90deg,transparent,#000_24px)]" : "";

  return (
    <div className="mx-auto flex max-w-[1280px] items-center gap-1 px-2 py-2 sm:px-3">
      {arrow(-1, more.left, lang === "pt" ? "Rolar para a esquerda" : "Scroll left")}
      <nav ref={row} aria-label={lang === "pt" ? "Ferramentas" : "Tools"} className={`relative flex min-w-0 flex-1 items-center gap-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${fade}`}>
        <a href={basePath(lang)} className={`${pill} border border-cyan-400/40 !text-cyan-300`}><LayoutGrid size={12} /> {lang === "pt" ? "Todas" : "All"}</a>
        {children ?? showroomTools.map((t) => <a key={t.id} href={t[lang].href} className={pill}>{t.label[lang]}</a>)}
        <span aria-hidden className="mx-1 h-4 w-px shrink-0 bg-white/15" />
        {tools.map((t) => (
          <a key={t.id} href={toolPath(t, lang)} aria-current={t.id === current ? "page" : undefined} className={pill}>{t.label[lang]}</a>
        ))}
      </nav>
      {arrow(1, more.right, lang === "pt" ? "Rolar para a direita" : "Scroll right")}
    </div>
  );
}
