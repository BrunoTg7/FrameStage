import { clientIp, json, sameOrigin } from "@/lib/http";
import { log, safeUrl } from "@/lib/log";
import { summarize } from "@/lib/pagespeed";
import { hit } from "@/lib/ratelimit";
import { publicUrl } from "@/lib/safefetch";
import type { PageSpeedData, Strategy } from "@/types/audit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const TEN_MINUTES = 600_000;
const cache = new Map<string, { at: number; data: PageSpeedData }>();
const CACHE_HEADER = { "cache-control": "public, max-age=0, s-maxage=600" };

export async function GET(req: Request) {
  if (!sameOrigin(req)) return json({ error: "invalid" }, 403);
  const params = new URL(req.url).searchParams;
  const strategy: Strategy = params.get("strategy") === "desktop" ? "desktop" : "mobile";
  const locale = params.get("locale") === "pt" ? "pt-BR" : "en";
  let target: URL;
  try {
    target = await publicUrl(params.get("url"));
  } catch {
    return json({ error: "invalid" }, 400);
  }

  const key = `${strategy}|${locale}|${target.href}`;
  const saved = cache.get(key);
  if (saved && Date.now() - saved.at < TEN_MINUTES) return json(saved.data, 200, CACHE_HEADER);

  try {
    if ((await hit(`framestage:psi:${clientIp(req)}`, 3600)) > 60) return json({ error: "limit" }, 429);
    const api = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
    api.searchParams.set("url", target.href);
    api.searchParams.set("strategy", strategy);
    api.searchParams.set("locale", locale);
    for (const category of ["PERFORMANCE", "ACCESSIBILITY", "BEST_PRACTICES", "SEO"]) api.searchParams.append("category", category);
    if (process.env.PAGESPEED_API_KEY) api.searchParams.set("key", process.env.PAGESPEED_API_KEY);

    log("pagespeed", `${strategy}: analisando ${safeUrl(target)}`);
    const res = await fetch(api, { signal: AbortSignal.timeout(55_000), cache: "no-store" });
    if (!res.ok) {
      log("pagespeed", `Google respondeu ${res.status}`);
      return res.status === 429 || res.status === 403 ? json({ error: "quota" }, 429) : json({ error: "failed" }, 502);
    }
    const data = summarize(await res.json(), target.href, strategy);
    if (cache.size > 200) cache.clear();
    cache.set(key, { at: Date.now(), data });
    return json(data, 200, CACHE_HEADER);
  } catch (error) {
    // The message may hold the request URL with the key, so log only the error type.
    log("pagespeed", `falhou ${safeUrl(target)}: ${(error as Error).name}`);
    return json({ error: "failed" }, 502);
  }
}
