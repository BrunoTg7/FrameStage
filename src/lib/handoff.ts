import type { Tool } from "@/types/audit";
import type { Snapshot } from "./audits";

export interface Handoff {
  url: string;
  input: string;
  tab: "showroom" | "seo" | "pagespeed";
  tools: Tool[];
  flat: boolean;
  results: Snapshot;
}

const KEY = "framestage:language-switch";

/**
 * Changing language reloads the page. This carries the screen over to the other language.
 * It is read once and expires quickly, so reloading or reopening still asks for the videos.
 */
export function saveHandoff(data: Handoff) {
  try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data })); } catch { /* private mode */ }
}

export function takeHandoff(): Handoff | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    const saved = raw ? (JSON.parse(raw) as { at: number; data: Handoff }) : null;
    return saved && Date.now() - saved.at < 30_000 ? saved.data : null;
  } catch {
    return null;
  }
}
