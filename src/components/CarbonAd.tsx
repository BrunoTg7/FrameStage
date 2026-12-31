"use client";
import { useEffect, useRef } from "react";
import { CARBON_PLACEMENT, CARBON_SERVE } from "@/lib/site";

/**
 * Carbon Ads unit (cdn.carbonads.com script). Carbon is an exclusive network:
 * enable it only when AdSense and own ads are turned off (see README).
 * If Carbon serves nothing, the "ads via Carbon" fallback link stays visible.
 */
export default function CarbonAd({ lang }: { lang: "en" | "pt" }) {
  const box = useRef<HTMLDivElement>(null);
  const fallback = useRef<HTMLAnchorElement>(null);
  const pt = lang === "pt";

  useEffect(() => {
    if (!CARBON_SERVE || !CARBON_PLACEMENT || !box.current) return;
    const script = document.createElement("script");
    script.async = true;
    script.type = "text/javascript";
    script.id = "_carbonads_js";
    script.src = `https://cdn.carbonads.com/carbon.js?serve=${CARBON_SERVE}&placement=${encodeURIComponent(CARBON_PLACEMENT)}`;
    // Carbon replaces the script node with the ad; give it a moment, then hide the fallback.
    script.onload = () => setTimeout(() => {
      if (!script.isConnected && fallback.current) fallback.current.style.display = "none";
    }, 1500);
    box.current.appendChild(script);
  }, []);

  if (!CARBON_SERVE || !CARBON_PLACEMENT) return null;
  return (
    <aside aria-label={pt ? "Publicidade" : "Advertisement"} className="mx-auto my-8 w-full max-w-[330px] text-center">
      <p className="mb-1 text-[11px] uppercase tracking-widest text-zinc-500">{pt ? "Publicidade" : "Advertisement"}</p>
      <div ref={box} className="min-h-[104px] overflow-hidden rounded-xl border border-white/10 bg-[#0E0E13]" />
      <a
        ref={fallback}
        href="https://www.carbonads.com/advertise"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-block text-xs text-zinc-500 hover:text-white"
      >
        ads via Carbon
      </a>
    </aside>
  );
}