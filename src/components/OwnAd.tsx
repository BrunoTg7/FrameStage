"use client";
import { useEffect, useState } from "react";
import { rotate, type Ad, type Place } from "@/lib/ads";

const cache = new Map<Place, Promise<Ad[]>>();
function load(place: Place) {
  if (!cache.has(place)) {
    cache.set(place, fetch(`/api/ads?place=${place}`).then((r) => r.json()).then((d: { ads: Ad[] }) => rotate(d.ads)).catch(() => []));
  }
  return cache.get(place)!;
}

/** Own ad slot. Slots on a page show different ads; with none, it invites advertisers. */
export default function OwnAd({ place, index = 0, lang }: { place: Place; index?: number; lang: "en" | "pt" }) {
  const [ad, setAd] = useState<Ad | null | undefined>(undefined);
  const pt = lang === "pt";

  useEffect(() => {
    load(place).then((ads) => setAd(ads.length ? ads[index % ads.length] : null));
  }, [place, index]);

  if (ad === undefined) return <div className="my-8 min-h-[100px]" />;
  return (
    <aside aria-label={pt ? "Publicidade" : "Advertisement"} className="mx-auto my-8 w-full max-w-[728px] text-center">
      {ad ? (
        <>
          <p className="mb-1 text-[11px] uppercase tracking-widest text-zinc-500">{pt ? "Publicidade" : "Advertisement"}</p>
          <a href={ad.link || (pt ? "/pt/anuncie" : "/advertise")} target={ad.link ? "_blank" : undefined} rel="sponsored noopener noreferrer" aria-label={ad.title} className="block overflow-hidden rounded-xl border border-white/10">
            {ad.type === "video" ? (
              <video src={ad.media} autoPlay muted loop playsInline className="mx-auto max-h-[320px] w-full object-contain" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={ad.media} alt={ad.title} className="mx-auto max-h-[320px] w-full object-contain" />
            )}
          </a>
          <a href={pt ? "/pt/anuncie" : "/advertise"} className="mt-1 inline-block text-xs text-zinc-500 hover:text-white">{pt ? "Anuncie aqui" : "Advertise here"}</a>
        </>
      ) : (
        <a href={pt ? "/pt/anuncie" : "/advertise"} className="grid min-h-[100px] place-items-center rounded-xl border border-dashed border-white/15 p-4 text-sm text-zinc-500 hover:border-cyan-400/50 hover:text-white">
          {pt ? "Anuncie aqui: fale com a gente" : "Advertise here: get in touch"}
        </a>
      )}
    </aside>
  );
}
