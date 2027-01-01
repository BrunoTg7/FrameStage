import { framingBlock } from "@/lib/framing";
import { clientIp, json, sameOrigin } from "@/lib/http";
import { log, safeUrl } from "@/lib/log";
import { parseMeta } from "@/lib/meta";
import { hit } from "@/lib/ratelimit";
import { fetchPage, publicUrl } from "@/lib/safefetch";
import type { SeoData } from "@/types/audit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!sameOrigin(req)) return json({ error: "invalid" }, 403);
  let target: URL;
  try {
    target = await publicUrl(new URL(req.url).searchParams.get("url"));
  } catch {
    return json({ error: "invalid" }, 400);
  }
  try {
    if ((await hit(`framestage:seo:${clientIp(req)}`, 3600)) > 60) return json({ error: "limit" }, 429);
    const page = await fetchPage(target);
    log("seo", `${safeUrl(page.url)} respondeu ${page.status}`);
    if (page.status >= 400 || !/html/i.test(page.headers["content-type"] ?? "")) return json({ error: "failed" }, 502);
    const blocked = framingBlock(page.headers, req.headers.get("host") ?? "");
    const data: SeoData = { url: page.url.href, status: page.status, ...parseMeta(page.body, page.url), iframeBlocked: Boolean(blocked), blockReason: blocked ?? "" };
    return json(data, 200, { "cache-control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600" });
  } catch (error) {
    log("seo", `falhou ${safeUrl(target)}: ${(error as Error).message}`);
    return json({ error: "failed" }, 502);
  }
}
