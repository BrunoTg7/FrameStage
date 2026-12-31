import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Ad } from "./ads";
import { hasRedis, redis } from "./redis";

export interface Lead { id: string; date: string; name: string; email: string; company: string; message: string }

/**
 * Without Redis, data lives in files inside data/. That works on your computer or your
 * own server. Vercel's disk is read-only, so there the site only reads data/ads.json.
 */
export const canWrite = hasRedis || !process.env.VERCEL;

const file = (name: "ads" | "leads") => path.join(/* turbopackIgnore: true */ process.cwd(), "data", `${name}.json`);

async function readFileList<T>(name: "ads" | "leads"): Promise<T[]> {
  try {
    return JSON.parse(await readFile(file(name), "utf8")) as T[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error; // a broken file must not be silently overwritten
  }
}
async function writeFileList(name: "ads" | "leads", list: unknown[]) {
  if (!canWrite) throw new Error("read-only");
  await mkdir(path.dirname(file(name)), { recursive: true });
  await writeFile(file(name), JSON.stringify(list, null, 2));
}

export async function readAds(): Promise<Ad[]> {
  if (!hasRedis) return readFileList<Ad>("ads");
  const raw = await redis("GET", "framestage:ads");
  return typeof raw === "string" ? (JSON.parse(raw) as Ad[]) : [];
}
export async function writeAds(ads: Ad[]) {
  if (!hasRedis) return writeFileList("ads", ads);
  await redis("SET", "framestage:ads", JSON.stringify(ads));
}

const leadRows = async () => (await redis("LRANGE", "framestage:leads", 0, 199)) as string[];

export async function readLeads(): Promise<Lead[]> {
  if (!hasRedis) return readFileList<Lead>("leads");
  return (await leadRows()).map((row) => JSON.parse(row) as Lead);
}
export async function addLead(lead: Lead) {
  if (!hasRedis) return writeFileList("leads", [lead, ...(await readFileList<Lead>("leads"))].slice(0, 200));
  await redis("LPUSH", "framestage:leads", JSON.stringify(lead));
  await redis("LTRIM", "framestage:leads", 0, 199);
}
export async function removeLead(id: string) {
  if (!hasRedis) return writeFileList("leads", (await readFileList<Lead>("leads")).filter((l) => l.id !== id));
  const row = (await leadRows()).find((r) => (JSON.parse(r) as Lead).id === id);
  if (row) await redis("LREM", "framestage:leads", 1, row);
}
