"use client";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { errorCode, getPageSpeed, decimal, savings } from "@/lib/audits";
import type { ApiError, PageSpeedData, Rating, Strategy } from "@/types/audit";

const BADGE: Record<Rating, string> = {
  good: "bg-emerald-400/15 text-emerald-300",
  "needs-improvement": "bg-amber-400/15 text-amber-300",
  poor: "bg-rose-400/15 text-rose-300",
};

function Gauge({ score, label, help }: { score: number | null; label: string; help: string }) {
  const color = score === null ? "#52525b" : score >= 90 ? "#34d399" : score >= 50 ? "#fbbf24" : "#fb7185";
  return (
    <figure className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-[#0E0E13] p-4">
      <svg viewBox="0 0 36 36" className="size-24" role="img" aria-label={`${label}: ${score ?? "-"}`}>
        <circle cx="18" cy="18" r="15.9155" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2.6" />
        <circle cx="18" cy="18" r="15.9155" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeDasharray={`${score ?? 0} 100`} transform="rotate(-90 18 18)" />
        <text x="18" y="21.5" textAnchor="middle" fill={color} className="font-mono text-[10px] font-bold">{score ?? "-"}</text>
      </svg>
      <figcaption className="text-center text-xs text-zinc-400"><strong className="block text-sm text-zinc-100">{label}</strong>{help}</figcaption>
    </figure>
  );
}

const Skeleton = ({ note }: { note: string }) => (
  <div role="status">
    <p className="mb-4 text-center text-sm text-zinc-400">{note}</p>
    <div className="grid animate-pulse grid-cols-2 gap-3 md:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-40 rounded-xl bg-white/5" />)}
    </div>
    <div className="mt-6 grid animate-pulse grid-cols-2 gap-3 md:grid-cols-5">
      {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-24 rounded-xl bg-white/5" />)}
    </div>
    <div className="mt-6 h-32 animate-pulse rounded-xl bg-white/5" />
  </div>
);

export default function PerformanceAuditPanel({ url }: { url: string }) {
  const t = useTranslations("perf");
  const common = useTranslations("common");
  const locale = useLocale();
  const audit = useTranslations("audit");
  const known = (id: string) => Boolean(id) && audit.has(id);
  const [strategy, setStrategy] = useState<Strategy>("mobile");
  const [attempt, setAttempt] = useState(0);
  type Result = { data?: PageSpeedData; error?: ApiError };
  const [results, setResults] = useState<Partial<Record<Strategy, Result>>>({});

  // Measure phone and computer together, so switching is instant.
  useEffect(() => {
    let current = true;
    setResults({});
    for (const s of ["mobile", "desktop"] as const) {
      getPageSpeed(url, s, locale, attempt > 0)
        .then((data) => { if (current) setResults((r) => ({ ...r, [s]: { data } })); })
        .catch((e) => { if (current) setResults((r) => ({ ...r, [s]: { error: errorCode(e) } })); });
    }
    return () => { current = false; };
  }, [url, locale, attempt]);

  const { data, error } = results[strategy] ?? {};
  const main = data?.scores.performance ?? null;

  return (
    <div>
      <p className="mb-6 rounded-xl border border-cyan-400/25 bg-cyan-400/5 p-4 text-sm leading-relaxed text-zinc-200">{t("about")}</p>
      <div className="mb-6 flex justify-center">
        <div className="inline-flex rounded-full border border-white/10 p-1 text-sm">
          {(["mobile", "desktop"] as const).map((s) => (
            <button key={s} onClick={() => setStrategy(s)} aria-pressed={strategy === s} className="rounded-full px-4 py-1 text-zinc-400 aria-pressed:bg-white/10 aria-pressed:text-white">
              {t(s)} <span className="font-mono text-xs">{results[s]?.data ? results[s]?.data?.scores.performance ?? "-" : results[s]?.error ? "!" : "…"}</span>
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-400/30 bg-rose-400/5 p-6 text-center">
          <p className="text-sm text-rose-300">{common(error)}</p>
          <button onClick={() => setAttempt((n) => n + 1)} className="mt-3 rounded-full border border-white/20 px-4 py-1.5 text-sm hover:bg-white/10">{common("retry")}</button>
        </div>
      ) : !data ? (
        <Skeleton note={t("running")} />
      ) : (
        <>
          {main !== null && (
            <p className="mb-2 text-center text-lg font-bold">{t(main >= 90 ? "verdictGood" : main >= 50 ? "verdictMid" : "verdictBad")}</p>
          )}
          <p className="mb-4 text-center text-xs text-zinc-500">{t("scale")}</p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {(["performance", "accessibility", "bestPractices", "seo"] as const).map((k) => <Gauge key={k} score={data.scores[k]} label={t(k)} help={t(`help.${k}`)} />)}
          </div>

          <h3 className="mb-2 mt-8 text-xs uppercase tracking-widest text-zinc-500">{t("vitals")}</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {data.vitals.map((v) => (
              <div key={v.id} className="rounded-xl border border-white/10 bg-[#0E0E13] p-3">
                <p className="text-xs text-zinc-500">{v.id} · {t(v.source)}</p>
                <p className="mt-1 font-mono text-xl font-bold">{decimal(v.display, locale)}</p>
                <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${BADGE[v.rating]}`}>{t(v.rating)}</span>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{t(`vital.${v.id}`)}</p>
              </div>
            ))}
          </div>

          <h3 className="mb-2 mt-8 text-xs uppercase tracking-widest text-zinc-500">{t("opportunities")}</h3>
          {data.opportunities.length > 0 && <p className="mb-2 text-xs text-zinc-400">{t("send")}</p>}
          {data.opportunities.length === 0 && <p className="text-sm text-zinc-400">{t("none")}</p>}
          {data.opportunities.map((o) => (
            <details key={o.id || o.title} className="mb-2 rounded-xl border border-white/10 bg-[#0E0E13] p-4">
              <summary className="cursor-pointer text-sm font-semibold">
                {known(o.id) ? audit(`${o.id}.title`) : o.title} {o.displayValue && <span className="ml-2 font-mono text-xs font-normal text-amber-300">{savings(o.displayValue, locale)}</span>}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{known(o.id) ? audit(`${o.id}.text`) : o.description}</p>
              {known(o.id) && <p className="mt-2 text-xs text-zinc-600">{o.title}</p>}
            </details>
          ))}
          <p className="mt-4 text-xs text-zinc-500">{t("source")}</p>
        </>
      )}
    </div>
  );
}
