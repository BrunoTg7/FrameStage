import { createHash } from "node:crypto";
import { hasRedis, redis, REDIS_TOKEN } from "@/lib/redis";

export const dynamic = "force-dynamic";

const TOTAL = "framestage:visits";

/** Counts one visit per IP per day. Only a hash is stored, and it expires in 24 h. */
export async function POST(req: Request) {
  const off = Response.json({ total: null }, { headers: { "cache-control": "no-store" } });
  if (!hasRedis) return off;
  try {
    const bot = /bot|crawl|spider|headless|preview|lighthouse/i.test(req.headers.get("user-agent") ?? "bot");
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const day = new Date().toISOString().slice(0, 10);
    const id = createHash("sha256").update(`${day}|${ip}|${REDIS_TOKEN}`).digest("hex");
    const isNew = !bot && (await redis("SET", `framestage:seen:${id}`, 1, "NX", "EX", 86400)) === "OK";
    const total = Number(isNew ? await redis("INCR", TOTAL) : await redis("GET", TOTAL)) || 0;
    return Response.json({ total }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("visit counter", error);
    return off;
  }
}
