"use client";
import { useEffect, useState } from "react";
import { BookOpen, X } from "lucide-react";
import type { Dict } from "@/lib/i18n";

const KEY = "framestage:guide-nudge";
/** Local date (YYYY-MM-DD). The card is hidden only on the day it was dismissed. */
const today = () => new Date().toLocaleDateString("en-CA");

/** Guide funnel card. Reappears every day; dismissing it only hides it until tomorrow. */
export default function Nudge({ t, lang }: { t: Dict; lang: "en" | "pt" }) {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    try { setHidden(localStorage.getItem(KEY) === today()); } catch { setHidden(false); }
  }, []);

  if (hidden) return null;
  const dismiss = () => {
    setHidden(true);
    try { localStorage.setItem(KEY, today()); } catch { /* private mode */ }
  };

  return (
    <div role="note" className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-cyan-400/25 bg-cyan-400/5 px-4 py-3 text-sm">
      <BookOpen size={18} className="shrink-0 text-cyan-300" aria-hidden />
      <p className="min-w-0 flex-1 text-zinc-300">{t.nudge}</p>
      <a href={lang === "en" ? "/guide" : "/pt/guia"} className="shrink-0 rounded-full border border-cyan-400/40 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-400/10">{t.nudgeCta}</a>
      <button onClick={dismiss} aria-label={t.nudgeClose} className="shrink-0 p-1 text-zinc-500 hover:text-white"><X size={15} /></button>
    </div>
  );
}