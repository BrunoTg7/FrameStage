"use client";
import { useCallback, useEffect, useState } from "react";
import type { Tool } from "@/types/audit";

const siteOf = (url: string | null) => {
  try { return url ? new URL(url).host.replace(/^www\./, "") : ""; } catch { return ""; }
};

/**
 * Each tool has its own video, for the site being tested. Nothing is saved: changing
 * the site or closing the page asks again. This is a courtesy gate, not security:
 * anyone with developer tools can skip it.
 */
export function useToolUnlock(url: string | null) {
  const site = siteOf(url);
  const [state, setState] = useState<{ site: string; tools: Tool[] }>({ site: "", tools: [] });
  // Going to another site forgets what was unlocked, even if the visitor comes back later.
  useEffect(() => setState((s) => (s.site === site ? s : { site, tools: [] })), [site]);

  const isUnlocked = (tool: Tool) => Boolean(site) && state.site === site && state.tools.includes(tool);
  const unlock = useCallback(
    (tool: Tool) => setState((s) => ({ site, tools: [...(s.site === site ? s.tools : []), tool] })),
    [site],
  );
  // Only used when the visitor switches language (see lib/handoff).
  const carry = useCallback((next: string, tools: Tool[]) => setState({ site: siteOf(next), tools }), []);
  const unlocked = state.site === site ? state.tools : [];
  return { site, unlocked, isUnlocked, unlock, carry };
}
