"use client";
import { useEffect, useState } from "react";
import { dictionaries, type Lang } from "@/lib/i18n";
import { normalizeUrl } from "@/lib/url";
import CurvedMonitorStage from "./CurvedMonitorStage";
import DesktopStage from "./DesktopStage";
import MobileStage from "./MobileStage";
import AdSlot from "./AdSlot";
import CarbonAd from "./CarbonAd";
import EthicalAds from "./EthicalAds";
import Nudge from "./Nudge";
import OwnAd from "./OwnAd";
import SeoSection from "./SeoSection";
import TabletStage from "./TabletStage";
import Topbar from "./Topbar";

const HISTORY = "framestage:recent";

function readHistory(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(HISTORY) ?? "[]");
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string").slice(0, 5) : [];
  } catch {
    return [];
  }
}

export default function Showroom({ lang }: { lang: Lang }) {
  const t = dictionaries[lang];
  const [input, setInput] = useState("");
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [flat, setFlat] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [check, setCheck] = useState<{ url: string; blocked: string | null }>({ url: "", blocked: null });

  // Ask the server whether the site refuses frames, before creating any iframe.
  useEffect(() => {
    if (!url || /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])([:/]|$)/.test(url)) return;
    let current = true;
    fetch(`/api/check?url=${encodeURIComponent(url)}`)
      .then((r) => r.json())
      .then((d: { blocked?: string | null }) => d.blocked ?? null)
      .catch(() => null)
      .then((blocked) => {
        if (!current) return;
        setCheck({ url, blocked });
        if (blocked) console.warn(`[FrameStage] ${url} bloqueia frames: ${blocked}`);
        else console.info(`[FrameStage] carregando ${url}`);
      });
    return () => { current = false; };
  }, [url]);

  const test = (raw: string) => {
    const next = normalizeUrl(raw);
    if (!next) return setError(t.invalid);
    if (new URL(next).origin === window.location.origin) return setError(t.sameOrigin);
    setError("");
    setInput(next);
    setUrl(next);
    const page = new URL(window.location.href);
    page.searchParams.set("url", next);
    window.history.replaceState(null, "", page);
    const list = [next, ...readHistory().filter((u) => u !== next)].slice(0, 5);
    setRecent(list);
    try { localStorage.setItem(HISTORY, JSON.stringify(list)); } catch { /* private mode */ }
  };

  useEffect(() => {
    setRecent(readHistory());
    const shared = new URLSearchParams(window.location.search).get("url");
    if (shared) test(shared);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const paste = async () => {
    try {
      setInput((await navigator.clipboard.readText()).trim());
      setError("");
    } catch {
      setError(t.pasteFail);
    }
  };

  const isLocal = url ? /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])/.test(url) : false;
  const checking = Boolean(url) && !isLocal && check.url !== url;
  const blocked = check.url === url ? check.blocked : null;
  const props = { url, flat, t, checking, blocked };

  return (
    <>
      <Topbar t={t} lang={lang} value={input} onChange={setInput} onSubmit={() => test(input)} onPaste={paste} flat={flat} onToggleFlat={() => setFlat((v) => !v)} testedUrl={url} onTest={test} />

      <nav aria-label="Stages" className="fixed inset-x-0 bottom-0 z-40 flex gap-2 overflow-x-auto border-t border-white/10 bg-[#070709]/90 p-2 min-[1440px]:inset-x-auto min-[1440px]:bottom-auto min-[1440px]:left-4 min-[1440px]:top-1/2 min-[1440px]:-translate-y-1/2 min-[1440px]:flex-col min-[1440px]:border-0 min-[1440px]:bg-transparent min-[1440px]:p-0">
        {(Object.keys(t.anchors) as (keyof typeof t.anchors)[]).map((id) => (
          <a key={id} href={`#${id}`} className="shrink-0 rounded-full border border-white/10 bg-[#0E0E13]/90 px-3 py-1.5 text-xs text-zinc-400 hover:border-cyan-400/50 hover:text-white">{t.anchors[id]}</a>
        ))}
      </nav>

      <main className="mx-auto w-full max-w-[1280px] px-4 pt-[108px] sm:pt-16">
        {/* Network ads above the fold; invisible until their env vars are set. Only one network at a time. */}
        <EthicalAds id="framestage-home" />
        <CarbonAd lang={lang} />
        <div className="pt-12 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{t.headline}</h1>
          <p className="mx-auto mt-4 max-w-xl text-zinc-400">{t.sub}</p>
          <p role="alert" className="mt-3 min-h-5 text-sm text-rose-400">{error}</p>
          {recent.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
              {t.recent}
              {recent.map((u) => (
                <button key={u} onClick={() => test(u)} title={u} className="max-w-56 truncate rounded-full border border-white/10 px-3 py-1 font-mono text-zinc-300 hover:border-white/30">{u.replace(/^https?:\/\//, "").replace(/\/$/, "")}</button>
              ))}
            </div>
          )}
          {isLocal && <p className="mt-3 text-xs text-amber-300/80">{t.localHint}</p>}
        </div>

        <Nudge t={t} lang={lang} />
        <AdSlot format="horizontal" label={lang === "pt" ? "Patrocinado" : "Sponsored"} />
        <CurvedMonitorStage {...props} />
        <DesktopStage {...props} />
        <OwnAd place="showroom" index={0} lang={lang} />
        <TabletStage {...props} />
        <OwnAd place="showroom" index={1} lang={lang} />
        <MobileStage {...props} />
        <SeoSection t={t} lang={lang} />
      </main>
    </>
  );
}
