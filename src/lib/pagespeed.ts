import type { Opportunity, PageSpeedData, Rating, Strategy, Vital } from "@/types/audit";

/* eslint-disable @typescript-eslint/no-explicit-any */
const LIMITS: Record<Vital["id"], [number, number]> = { LCP: [2500, 4000], CLS: [0.1, 0.25], INP: [200, 500], TBT: [200, 600], FCP: [1800, 3000], TTFB: [800, 1800] };

const rate = (id: Vital["id"], value: number): Rating => (value <= LIMITS[id][0] ? "good" : value <= LIMITS[id][1] ? "needs-improvement" : "poor");

function vital(id: Vital["id"], value: unknown, source: Vital["source"]): Vital | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const display = id === "CLS" ? value.toFixed(2) : value >= 1000 ? `${(value / 1000).toFixed(1)} s` : `${Math.round(value)} ms`;
  return { id, display, rating: rate(id, value), source };
}

/** Markdown links in Lighthouse descriptions become plain text. */
const plain = (text = "") => String(text).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/`/g, "").slice(0, 400);

/** Keeps only what the panel shows. Lab values describe the load; field values come from real visitors. */
export function summarize(raw: any, url: string, strategy: Strategy): PageSpeedData {
  const lh = raw?.lighthouseResult;
  if (!lh?.categories || !lh?.audits) throw new Error(lh?.runtimeError?.message ?? "no lighthouse result");
  const score = (id: string) => (typeof lh.categories[id]?.score === "number" ? Math.round(lh.categories[id].score * 100) : null);
  const lab = (id: string) => lh.audits[id]?.numericValue;
  const field = (id: string) => raw.loadingExperience?.metrics?.[id]?.percentile;

  const vitals = [
    vital("LCP", lab("largest-contentful-paint"), "lab"),
    vital("CLS", lab("cumulative-layout-shift"), "lab"),
    vital("INP", field("INTERACTION_TO_NEXT_PAINT"), "field") ?? vital("TBT", lab("total-blocking-time"), "lab"),
    vital("FCP", lab("first-contentful-paint"), "lab"),
    vital("TTFB", field("EXPERIMENTAL_TIME_TO_FIRST_BYTE"), "field") ?? vital("TTFB", lab("server-response-time"), "lab"),
  ].filter((v): v is Vital => v !== null);

  // Works with both classic "opportunity" audits and the newer "insight" audits.
  const saving = (a: any) => Math.max(a.details?.overallSavingsMs ?? 0, a.metricSavings?.LCP ?? 0, a.metricSavings?.FCP ?? 0, a.metricSavings?.TBT ?? 0) + (a.details?.overallSavingsBytes ?? 0) / 1000;
  const opportunities: Opportunity[] = (lh.categories.performance?.auditRefs ?? [])
    .filter((ref: any) => ref.group !== "metrics")
    .map((ref: any) => lh.audits[ref.id])
    .filter((a: any) => a && typeof a.score === "number" && a.score < 0.9 && (saving(a) > 0 || a.details?.type === "opportunity" || /-insight$/.test(a.id)))
    .sort((a: any, b: any) => saving(b) - saving(a) || a.score - b.score)
    .slice(0, 5)
    .map((a: any) => ({ id: String(a.id ?? ""), title: plain(a.title), description: plain(a.description), displayValue: plain(a.displayValue) }));

  return {
    url,
    strategy,
    scores: { performance: score("performance"), accessibility: score("accessibility"), bestPractices: score("best-practices"), seo: score("seo") },
    vitals,
    opportunities,
  };
}
