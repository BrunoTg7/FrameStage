import type { SeoData } from "@/types/audit";

export type Level = "ok" | "warn" | "bad";
export interface SeoCheck { id: string; level: Level; key: string; values?: Record<string, string | number> ; raw?: string }

/** The checklist, shared by the panel and the report. `key` is a message inside "seo". */
export function seoChecks(data: SeoData): SeoCheck[] {
  const chars = (id: string, text: string, min: number, max: number): SeoCheck =>
    !text ? { id, level: "bad", key: "missing" } : { id, level: text.length >= min && text.length <= max ? "ok" : "warn", key: "chars", values: { count: text.length } };
  const present = (id: string, found: unknown, level: Level = "warn"): SeoCheck =>
    found ? { id, level: "ok", key: "found" } : { id, level, key: "missing" };
  const noindex = /noindex|none/i.test(data.robots);
  return [
    chars("title", data.title, 10, 60),
    chars("description", data.description, 50, 160),
    present("ogImage", data.ogImage, "bad"),
    present("canonical", data.canonical),
    !data.viewport ? { id: "viewport", level: "bad", key: "missing" } : { id: "viewport", level: /width\s*=\s*device-width/i.test(data.viewport) ? "ok" : "warn", key: "found", raw: data.viewport.slice(0, 48) },
    present("hreflang", data.hasHreflang),
    data.jsonLd ? { id: "jsonLd", level: "ok", key: "blocks", values: { count: data.jsonLd } } : { id: "jsonLd", level: "warn", key: "missing" },
    noindex ? { id: "robots", level: "bad", key: "noindex" } : { id: "robots", level: "ok", key: "indexable" },
    data.iframeBlocked ? { id: "iframe", level: "warn", key: "blocked", raw: data.blockReason } : { id: "iframe", level: "ok", key: "allowed" },
  ];
}
