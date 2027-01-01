"use client";
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { rotate, type Ad, type Place } from "@/lib/ads";
import { AD_NETWORK } from "@/lib/site";

const cache = new Map<Place, Promise<Ad[]>>();
export function loadAds(place: Place) {
  if (!cache.has(place)) {
    cache.set(place, fetch(`/api/ads?place=${place}`).then((r) => r.json()).then((d: { ads: Ad[] }) => rotate(d.ads)).catch(() => []));
  }
  return cache.get(place)!;
}

/** Own ad slot. Slots on a page show different ads; with none, it invites advertisers. */
export default function OwnAd({ place, index = 0, lang }: { place: Place; index?: number; lang: "en" | "pt" }) {
  const [ad, setAd] = useState<Ad | null | undefined>(undefined);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pt = lang === "pt";

  useEffect(() => {
    if (AD_NETWORK) return;
    loadAds(place).then((ads) => setAd(ads.length ? ads[index % ads.length] : null));
  }, [place, index]);

  // Download and play only while the video is on screen: saves bandwidth.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, [ad]);

  // Browsers only autoplay muted video; the button lets the visitor turn the sound on.
  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    if (!video.muted) void video.play().catch(() => {});
    setMuted(video.muted);
  };

  if (AD_NETWORK) return null;
  if (ad === undefined) return <div className="my-8 min-h-[100px]" />;
  return (
    <aside aria-label={pt ? "Publicidade" : "Advertisement"} className="mx-auto my-8 w-full max-w-[728px] text-center">
      {ad ? (
        <>
          <p className="mb-1 text-[11px] uppercase tracking-widest text-zinc-500">{pt ? "Publicidade" : "Advertisement"}</p>
          <span className="relative block">
            <a href={ad.link || (pt ? "/pt/anuncie" : "/advertise")} target={ad.link ? "_blank" : undefined} rel="sponsored noopener noreferrer" aria-label={ad.title} className="block overflow-hidden rounded-xl border border-white/10">
              {ad.type === "video" ? (
                <video ref={videoRef} src={ad.media} preload="none" muted loop playsInline className="mx-auto max-h-[320px] w-full object-contain" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ad.media} alt={ad.title} className="mx-auto max-h-[320px] w-full object-contain" />
              )}
            </a>
            {ad.type === "video" && (
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={!muted}
                aria-label={muted ? (pt ? "Ativar som" : "Unmute") : pt ? "Desligar som" : "Mute"}
                title={muted ? (pt ? "Ativar som" : "Unmute") : pt ? "Desligar som" : "Mute"}
                className="absolute bottom-3 right-3 rounded-full bg-black/60 p-2 text-white hover:bg-black/85"
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            )}
          </span>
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