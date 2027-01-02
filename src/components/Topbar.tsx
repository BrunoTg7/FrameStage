"use client";
import { Box, ClipboardPaste, Square, X } from "lucide-react";
import LocalhostHelp from "./LocalhostHelp";
import type { Dict, Lang } from "@/lib/i18n";

interface Props {
  t: Dict;
  lang: Lang;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onPaste: () => void;
  flat: boolean;
  onToggleFlat: () => void;
  testedUrl: string | null;
  onTest: (url: string) => void;
  onSwitchLanguage: () => void;
}

export default function Topbar({ t, lang, value, onChange, onSubmit, onPaste, flat, onToggleFlat, testedUrl, onTest, onSwitchLanguage }: Props) {
  const query = testedUrl ? `?url=${encodeURIComponent(testedUrl)}` : "";
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[108px] sm:h-16 border-b border-white/10 bg-[#070709]/85 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1500px] flex-wrap content-center items-center justify-between gap-2 px-3 sm:flex-nowrap sm:gap-4">
        <a href={lang === "en" ? "/" : "/pt"} className="flex shrink-0 items-center gap-2 font-bold" aria-label="FrameStage">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={28} height={28} />
          <span className="sm:hidden md:inline">Frame<span className="brand-text">Stage</span></span>
        </a>

        <form className="order-last mx-auto flex min-w-0 max-w-2xl basis-full sm:order-none sm:flex-1 sm:basis-0 items-center gap-1 rounded-full border border-white/10 bg-[#0E0E13] p-1 pl-3 focus-within:border-cyan-400/60" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
          <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={t.placeholder} aria-label="URL" inputMode="url" autoCapitalize="none" spellCheck={false} className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-none placeholder:text-zinc-600" />
          {value ? (
            <button type="button" onClick={() => onChange("")} title={t.clear} aria-label={t.clear} className="p-1.5 text-zinc-500 hover:text-white"><X size={15} /></button>
          ) : (
            <button type="button" onClick={onPaste} title={t.paste} aria-label={t.paste} className="p-1.5 text-zinc-500 hover:text-white"><ClipboardPaste size={15} /></button>
          )}
          <button type="submit" className="brand-bg shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold text-black sm:px-4">{t.test}</button>
        </form>

        <LocalhostHelp lang={lang} onTest={onTest} />

        <button onClick={onToggleFlat} aria-pressed={!flat} className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1.5 text-xs hover:border-white/30">
          {flat ? <Square size={14} /> : <Box size={14} />}
          <span className="hidden sm:inline">{flat ? t.flat : t.mode3d}</span>
        </button>

        <nav aria-label="Language" className="flex shrink-0 text-xs font-semibold">
          {(["en", "pt"] as const).map((l) => (
            // Full navigation: each language has its own <html lang>
            <a key={l} href={(l === "en" ? "/" : "/pt") + query} aria-current={l === lang ? "page" : undefined} onClick={(e) => { if (l !== lang && !e.ctrlKey && !e.metaKey && !e.shiftKey) onSwitchLanguage(); }} className="rounded px-1.5 py-1 uppercase text-zinc-500 aria-[current=page]:bg-white/10 aria-[current=page]:text-white">{l}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}
