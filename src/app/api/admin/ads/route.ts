import { parseAd } from "@/lib/ads";
import { isAdmin } from "@/lib/auth";
import { json, sameOrigin } from "@/lib/http";
import { log } from "@/lib/log";
import { canWrite, readAds, writeAds } from "@/lib/store";

export const dynamic = "force-dynamic";

const denied = (req: Request, writing = true) => {
  if (!sameOrigin(req) || !isAdmin(req)) return json({ error: "Faça login." }, 401);
  if (writing && !canWrite) return json({ error: "Na Vercel sem banco, edite os anúncios no seu computador e publique de novo." }, 503);
  return null;
};

export async function GET(req: Request) {
  return denied(req, false) ?? json({ ads: await readAds() });
}

/** Creates or updates one ad. */
export async function POST(req: Request) {
  const no = denied(req);
  if (no) return no;
  const ad = parseAd(await req.json().catch(() => null));
  if (!ad) return json({ error: "Confira os campos. Link e mídia precisam começar com https://." }, 400);
  const ads = await readAds();
  const index = ads.findIndex((a) => a.id === ad.id);
  if (index >= 0) ads[index] = ad;
  else if (ads.length >= 50) return json({ error: "Limite de 50 anúncios." }, 400);
  else ads.push(ad);
  await writeAds(ads);
  log("admin", `anúncio salvo: ${ad.title}`);
  return json({ ads });
}

export async function DELETE(req: Request) {
  const no = denied(req);
  if (no) return no;
  const id = new URL(req.url).searchParams.get("id");
  const ads = (await readAds()).filter((a) => a.id !== id);
  await writeAds(ads);
  return json({ ads });
}
