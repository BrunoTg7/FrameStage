import { liveAds, type Place } from "@/lib/ads";
import { folderAds } from "@/lib/folder";
import { log } from "@/lib/log";
import { readAds } from "@/lib/store";

export const dynamic = "force-dynamic";

const safeDecode = (value: string) => {
  try { return decodeURIComponent(value); } catch { return value; }
};

export async function GET(req: Request) {
  const requested = new URL(req.url).searchParams.get("place");
  const place: Place = requested === "guide" || requested === "advertise" ? requested : "showroom";
  let ads: ReturnType<typeof liveAds> = [];
  let saved: ReturnType<typeof liveAds> = [];
  try {
    saved = await readAds();
  } catch (error) {
    console.error("ads", error);
  }
  // A file already registered in /admin follows the panel settings, not the folder defaults.
  const registered = new Set(saved.map((a) => safeDecode(a.media)));
  const loose = (await folderAds()).filter((a) => !registered.has(safeDecode(a.media)));
  ads = liveAds([...saved, ...loose], place);
  log("anuncios", `${ads.length} ativo(s) em ${place} (${loose.length} direto da pasta)`);
  // Cached at the edge for a minute to save database reads.
  return Response.json({ ads }, { headers: { "cache-control": "public, max-age=0, s-maxage=60" } });
}
