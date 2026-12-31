import { request as http } from "node:http";
import { request as https } from "node:https";
import { isIP } from "node:net";
import { framingBlock } from "@/lib/framing";
import { resolvePublic } from "@/lib/guard";
import { clientIp, json, sameOrigin } from "@/lib/http";
import { log, safeUrl } from "@/lib/log";
import { hit } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/** Reads only the response headers, connecting to the exact IP that was validated. */
async function head(url: URL): Promise<{ status: number; headers: Record<string, string | string[] | undefined> }> {
  if (!/^https?:$/.test(url.protocol)) throw new Error("blocked protocol");
  const address = await resolvePublic(url.hostname, Number(url.port || (url.protocol === "https:" ? 443 : 80)));
  const family = isIP(address);
  return new Promise((resolve, reject) => {
    const req = (url.protocol === "https:" ? https : http)(
      url,
      {
        agent: false,
        headers: { "user-agent": "Mozilla/5.0 (FrameStage check)", accept: "text/html" },
        signal: AbortSignal.timeout(8000),
        lookup: (_host, options, done) => {
          if (options.all) (done as unknown as (e: null, a: object[]) => void)(null, [{ address, family }]);
          else done(null, address, family);
        },
      },
      (res) => {
        resolve({ status: res.statusCode ?? 0, headers: res.headers });
        res.destroy();
      },
    );
    req.on("error", reject);
    req.end();
  });
}

export async function GET(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  let url: URL;
  try {
    url = new URL(new URL(req.url).searchParams.get("url") ?? "");
  } catch {
    return json({ blocked: null });
  }
  try {
    if ((await hit(`framestage:check:${clientIp(req)}`, 3600)) > 120) return json({ blocked: null });
    const me = req.headers.get("host") ?? "";
    for (let hop = 0; hop < 6; hop++) {
      const res = await head(url);
      const location = res.headers.location;
      if (res.status >= 300 && res.status < 400 && typeof location === "string") {
        url = new URL(location, url);
        log("check", `redirecionado para ${safeUrl(url)}`);
        continue;
      }
      const blocked = framingBlock(res.headers, me);
      log("check", `${safeUrl(url)} respondeu ${res.status}; ${blocked ? `BLOQUEIA frames (${blocked})` : "permite frames"}`);
      return json({ blocked });
    }
    log("check", `${safeUrl(url)}: redirecionamentos demais`);
  } catch (error) {
    log("check", `não foi possível consultar ${safeUrl(url)}: ${(error as Error).message}`);
  }
  return json({ blocked: null });
}
