export type Place = "showroom" | "guide" | "advertise";

export interface Ad {
  id: string;
  title: string;
  link: string;
  media: string;
  type: "image" | "video";
  places: Place[];
  weight: number; // 1 to 10
  active: boolean;
  start: string; // YYYY-MM-DD or ""
  end: string;
}

const isHttps = (value: string) => {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
};
const isDate = (value: string) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value);

/** Validates untrusted input. Returns a clean Ad or null. */
export function parseAd(input: unknown): Ad | null {
  const a = input as Partial<Ad> | null;
  if (!a || typeof a !== "object") return null;
  const title = String(a.title ?? "").trim().slice(0, 100);
  const link = String(a.link ?? "").trim();
  const media = String(a.media ?? "").trim();
  const places = (Array.isArray(a.places) ? a.places : []).filter((p): p is Place => p === "showroom" || p === "guide" || p === "advertise");
  const start = String(a.start ?? "");
  const end = String(a.end ?? "");
  if (!title || !isHttps(link) || !(isHttps(media) || /^\/[\w./-]+$/.test(media))) return null;
  if (a.type !== "image" && a.type !== "video") return null;
  if (!places.length || !isDate(start) || !isDate(end)) return null;
  const id = typeof a.id === "string" && /^[\w-]{1,40}$/.test(a.id) ? a.id : crypto.randomUUID();
  const weight = Math.min(10, Math.max(1, Math.round(Number(a.weight)) || 1));
  return { id, title, link, media, type: a.type, places, weight, active: a.active !== false, start, end };
}

/** Active ads for a place. Dates are compared in Brasília time. */
export function liveAds(ads: Ad[], place: Place, now = new Date()): Ad[] {
  const today = now.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  return ads.filter((a) => a.active && a.places.includes(place) && (!a.start || a.start <= today) && (!a.end || a.end >= today));
}

/** Random order where a heavier ad tends to come first. */
export function rotate(ads: Ad[], random = Math.random): Ad[] {
  return ads
    .map((ad) => ({ ad, key: Math.pow(random(), 1 / ad.weight) }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.ad);
}