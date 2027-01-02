"use client";
import { CheckCircle2, Lock } from "lucide-react";
import { NextIntlClientProvider, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import en from "../../messages/en.json";
import pt from "../../messages/pt.json";
import { useToolUnlock } from "@/hooks/useToolUnlock";
import { restore, snapshot } from "@/lib/audits";
import { saveHandoff, takeHandoff, type Handoff } from "@/lib/handoff";
import ExportMockupButton from "./ExportMockupButton";
import PerformanceAuditPanel from "./PerformanceAuditPanel";
import ReportButtons from "./ReportButtons";
import RewardedVideoGate from "./RewardedVideoGate";
import type { Tool } from "@/types/audit";
import SeoPreviewPanel from "./SeoPreviewPanel";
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
import ToolsBar, { pill } from "./ToolsBar";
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

type Tab = "showroom" | "seo" | "pagespeed";

export default function Showroom({ lang }: { lang: Lang }) {
  return (
    <NextIntlClientProvider locale={lang} messages={lang === "pt" ? pt : en} timeZone="America/Sao_Paulo">
      <Studio lang={lang} />
    </NextIntlClientProvider>
  );
}

function Studio({ lang }: { lang: Lang }) {
  const tools = useTranslations("tabs");
  const common = useTranslations("common");
  const [tab, setTab] = useState<Tab>("showroom");
  const [pending, setPending] = useState<{ tool: Tool; action: () => void } | null>(null);
  const t = dictionaries[lang];
  const [input, setInput] = useState("");
  const [url, setUrl] = useState<string | null>(null);
  const { site, unlocked, isUnlocked, unlock, carry } = useToolUnlock(url);
  const handoff = useRef<Handoff | null | undefined>(undefined);
  const wanted = useRef<Tool | null>(null); // tool asked for by the "all tools" page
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
    setTab("showroom"); // a new site asks for its own unlock
    const page = new URL(window.location.href);
    page.searchParams.set("url", next);
    window.history.replaceState(null, "", page);
    const ask = wanted.current;
    if (ask && ask !== "export") {
      wanted.current = null;
      setPending({ tool: ask, action: () => setTab(ask) });
    }
    const list = [next, ...readHistory().filter((u) => u !== next)].slice(0, 5);
    setRecent(list);
    try { localStorage.setItem(HISTORY, JSON.stringify(list)); } catch { /* private mode */ }
  };

  useEffect(() => {
    setRecent(readHistory());
    // Kept in a ref: development mode runs this effect twice.
    if (handoff.current === undefined) handoff.current = takeHandoff();
    const saved = handoff.current;
    const params = new URLSearchParams(window.location.search);
    const shared = params.get("url");
    const tool = params.get("tool");
    if (!saved && (tool === "seo" || tool === "pagespeed" || tool === "export")) {
      wanted.current = tool;
      if (!shared) {
        if (tool === "export") setError(common("needUrl"));
        else setTab(tool);
      }
    }
    if (shared) test(shared);
    if (saved) {
      setFlat(saved.flat);
      if (!saved.url) setInput(saved.input);
      if (saved.url && saved.url === shared) {
        restore(saved.url, lang, saved.results);
        carry(saved.url, saved.tools);
        setTab(saved.tab);
      }
    }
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
  const gate = (tool: Tool, action: () => void) => (isUnlocked(tool) ? action() : setPending({ tool, action }));
  const openTab = (next: Tab) => {
    const show = () => {
      setTab(next);
      window.scrollTo({ top: 0 });
    };
    // With no public site there is nothing to unlock: the panel explains what is missing.
    if (next === "showroom" || !url || isLocal) show();
    else gate(next, show);
  };
  const needUrl = () => {
    setError(common("needUrl"));
    setTab("showroom");
    window.scrollTo({ top: 0 });
    document.querySelector<HTMLInputElement>('header input[aria-label="URL"]')?.focus();
  };
  const prepareScreenCapture = () => {
    const was = flat;
    setFlat(true);
    setTab("showroom");
    document.body.classList.add("fs-capturing");
    return () => {
      setFlat(was);
      document.body.classList.remove("fs-capturing");
    };
  };
  const switchLanguage = () => saveHandoff({ url: url ?? "", input, tab, tools: unlocked, flat, results: url ? snapshot(url, lang) : {} });
  const names = { showroom: tools("showroom"), seo: tools("seo"), pagespeed: tools("performance") };
  const tabItems: [Tab, string][] = [["showroom", tools("showroom")], ["seo", tools("seo")], ["pagespeed", tools("performance")]];
  const props = { url, flat, t, checking, blocked, onAudit: openTab };

  return (
    <>
      <Topbar t={t} lang={lang} value={input} onChange={setInput} onSubmit={() => test(input)} onPaste={paste} flat={flat} onToggleFlat={() => setFlat((v) => !v)} testedUrl={url} onTest={test} onSwitchLanguage={switchLanguage} />

      <nav aria-label="Stages" hidden={tab !== "showroom"} data-chrome className="[&[hidden]]:hidden fixed inset-x-0 bottom-0 z-40 flex justify-between gap-1 border-t border-white/10 bg-[#070709]/90 p-1.5 min-[1440px]:flex min-[1440px]:gap-2 min-[1440px]:inset-x-auto min-[1440px]:bottom-auto min-[1440px]:left-4 min-[1440px]:top-1/2 min-[1440px]:-translate-y-1/2 min-[1440px]:flex-col min-[1440px]:border-0 min-[1440px]:bg-transparent min-[1440px]:p-0">
        {(Object.keys(t.anchors) as (keyof typeof t.anchors)[]).map((id) => (
          <a key={id} href={`#${id}`} className="whitespace-nowrap rounded-full border border-white/10 bg-[#0E0E13]/90 px-2 py-1.5 text-center text-[11px] min-[1440px]:px-3 min-[1440px]:text-xs text-zinc-400 hover:border-cyan-400/50 hover:text-white">{t.anchors[id]}</a>
        ))}
      </nav>

      <div data-chrome className="sticky top-[108px] z-30 mt-[108px] border-b border-white/10 bg-[#070709]/90 backdrop-blur sm:top-16 sm:mt-16">
        <ToolsBar lang={lang}>
          <div role="tablist" aria-label={tools("label")} className="flex shrink-0 gap-1">
            {tabItems.map(([id, label]) => (
              <button key={id} role="tab" id={`tab-${id}`} aria-selected={tab === id} onClick={() => openTab(id)} className={pill}>
                {label}
                {id !== "showroom" && (isUnlocked(id) ? <CheckCircle2 size={12} className="shrink-0 text-emerald-400" aria-label={tools("unlocked")} /> : <Lock size={12} className="shrink-0 text-zinc-500" aria-label={tools("locked")} />)}
              </button>
            ))}
          </div>
          <ExportMockupButton url={url} unlocked={isUnlocked("export")} gate={(action) => gate("export", action)} onNeedUrl={needUrl} prepareScreenCapture={prepareScreenCapture} />
        </ToolsBar>
      </div>

      {tab !== "showroom" && (
        <main role="tabpanel" aria-labelledby={`tab-${tab}`} className="mx-auto min-h-[50vh] w-full max-w-[1100px] px-4 py-6">
          <h1 className="text-center text-2xl font-bold tracking-tight">{names[tab]}</h1>
          {!url || isLocal ? (
            <p className="mt-8 rounded-xl border border-white/10 bg-[#0E0E13] p-8 text-center text-sm text-zinc-400">{common(url ? "localOnly" : "needUrl")}</p>
          ) : (
            <>
              <p className="mb-6 mt-1 truncate text-center font-mono text-xs text-zinc-500">{url}</p>
              {isUnlocked(tab) ? (
                <>
                  {tab === "seo" ? <SeoPreviewPanel url={url} /> : <PerformanceAuditPanel url={url} />}
                  <OwnAd place="showroom" index={0} lang={lang} />
                  <ReportButtons key={url} url={url} require={(action) => gate(tab === "seo" ? "pagespeed" : "seo", action)} />
                </>
              ) : (
                <div className="text-center">
                  <button onClick={() => setPending({ tool: tab, action: () => {} })} className="brand-bg rounded-full px-5 py-2 text-sm font-semibold text-black">{tools("watch")}</button>
                </div>
              )}
            </>
          )}
        </main>
      )}

      {pending && (
        <RewardedVideoGate
          key={pending.tool}
          tool={pending.tool === "export" ? tools("export") : names[pending.tool]}
          site={site}
          onClose={() => setPending(null)}
          onUnlock={() => {
            unlock(pending.tool);
            setPending(null);
            pending.action();
          }}
        />
      )}

      {/* Kept mounted while hidden, so the screens do not reload. */}
      <main hidden={tab !== "showroom"} className="mx-auto w-full max-w-[1280px] px-4">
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
        <a href={lang === "pt" ? "/pt/ferramentas" : "/tools"} className="mx-auto my-8 block max-w-xl rounded-xl border border-cyan-400/30 bg-[#0E0E13] p-5 text-center hover:border-cyan-400">
          <span className="block font-bold">{lang === "pt" ? "Todas as ferramentas grátis" : "All free tools"}</span>
          <span className="mt-1 block text-sm text-zinc-400">{lang === "pt" ? "QR Code, Pix, imagens, segurança, links quebrados e mais." : "QR codes, images, security, broken links and more."}</span>
        </a>
        <SeoSection t={t} lang={lang} />
      </main>
    </>
  );
}
