import { clientIp, json, sameOrigin } from "@/lib/http";
import { log, safeUrl } from "@/lib/log";
import { hit } from "@/lib/ratelimit";
import { publicUrl } from "@/lib/safefetch";
import { domain, links, security, sitemap } from "@/lib/tools/checks";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const checks = { security, links, sitemap, domain };
const PER_HOUR = { security: 40, links: 10, sitemap: 40, domain: 30 };

export async function GET(req: Request) {
  if (!sameOrigin(req)) return json({ error: "invalid" }, 403);
  const params = new URL(req.url).searchParams;
  const kind = params.get("kind") as keyof typeof checks;
  if (!Object.prototype.hasOwnProperty.call(checks, kind)) return json({ error: "invalid" }, 400);
  let target: URL;
  try {
    // An expired domain no longer resolves: the lookup only needs a well-formed name,
    // and the only server contacted is the official registry.
    if (kind === "domain") {
      target = new URL(params.get("url") ?? "");
      if (!/^([a-z0-9-]+\.)+([a-z]{2,}|xn--[a-z0-9-]+)\.?$/i.test(target.hostname)) throw new Error("invalid");
    } else target = await publicUrl(params.get("url"));
  } catch {
    return json({ error: "invalid" }, 400);
  }
  try {
    if ((await hit(`framestage:tool:${kind}:${clientIp(req)}`, 3600)) > PER_HOUR[kind]) return json({ error: "limit" }, 429);
    log("ferramentas", `${kind}: ${safeUrl(target)}`);
    return json(await checks[kind](target));
  } catch (error) {
    const message = (error as Error).message;
    log("ferramentas", `${kind} falhou ${safeUrl(target)}: ${message}`);
    return json({ error: message === "unknown domain" ? "notfound" : "failed" }, 502);
  }
}
