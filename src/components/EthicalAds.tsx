"use client";
import { useEffect } from "react";
import { AD_NETWORK, ETHICALADS_PUBLISHER } from "@/lib/site";

/**
 * EthicalAds unit (privacy-first, no tracking, no cookie banner).
 * Policy: the only ad on the page (own promotions are fine), above the fold.
 * The site is dark-only, so the ad renders with the dark theme.
 */
export default function EthicalAds({ id = "framestage-top", keywords }: { id?: string; keywords?: string }) {
  useEffect(() => {
    if (AD_NETWORK !== "ethical" || document.getElementById("ethicalads-js")) return;
    const script = document.createElement("script");
    script.id = "ethicalads-js";
    script.async = true;
    script.src = "https://media.ethicalads.io/media/client/ethicalads.min.js";
    document.head.appendChild(script);
  }, []);

  if (AD_NETWORK !== "ethical") return null;
  return (
    <div className="my-6 flex justify-center">
      <div
        id={id}
        data-ea-publisher={ETHICALADS_PUBLISHER}
        data-ea-type="image"
        {...(keywords ? { "data-ea-keywords": keywords } : {})}
        className="dark min-h-[104px] w-full max-w-[320px]"
      />
    </div>
  );
}