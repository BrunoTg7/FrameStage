import { createHash } from "node:crypto";
import { hasRedis, redis, REDIS_TOKEN } from "./redis";

export const PER_IP_HOUR = 100;
export const GLOBAL_DAY = 1000;

// Fallback without Redis: per server instance only, so it is a weak limit.
const memory = new Map<string, number>();

export async function hit(key: string, ttl: number): Promise<number> {
  if (hasRedis) {
    await redis("SET", key, 0, "NX", "EX", ttl);
    return Number(await redis("INCR", key));
  }
  if (memory.size > 5000) memory.clear();
  const n = (memory.get(key) ?? 0) + 1;
  memory.set(key, n);
  return n;
}

export async function allowCapture(ip: string): Promise<boolean> {
  const now = new Date().toISOString();
  const id = createHash("sha256").update(`${ip}|${REDIS_TOKEN ?? ""}`).digest("hex").slice(0, 32);
  if ((await hit(`framestage:shot:${now.slice(0, 13)}:${id}`, 3600)) > PER_IP_HOUR) return false;
  return (await hit(`framestage:shot:day:${now.slice(0, 10)}`, 86400)) <= GLOBAL_DAY;
}
