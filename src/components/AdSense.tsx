"use client";
import { useEffect, useRef, useState } from "react";
import { AD_NETWORK, ADSENSE_CLIENT, ADSENSE_SLOT } from "@/lib/site";

const KEY = "framestage:ads-consent";

/** AdSense unit for frame-free pages only. The Google script loads after consent. */
export default function AdSense({ lang }: { lang: "en" | "pt" }) {
  const [consent, setConsent] = useState<string | null>(null);
  const pushed = useRef(false);
  const pt = lang === "pt";

  useEffect(() => {
    try { setConsent(localStorage.getItem(KEY) ?? ""); } catch { setConsent(""); }
  }, []);

  useEffect(() => {
    if (AD_NETWORK || consent !== "yes" || !ADSENSE_CLIENT || pushed.current) return;
    pushed.current = true;
    if (!document.getElementById("adsense-js")) {
      const s = document.createElement("script");
      s.id = "adsense-js";
      s.async = true;
      s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
      document.head.appendChild(s);
    }
    if (ADSENSE_SLOT) {
      const w = window as unknown as { adsbygoogle?: object[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    }
  }, [consent]);

  if (AD_NETWORK || !ADSENSE_CLIENT || consent === null) return null;

  const choose = (value: "yes" | "no") => {
    try { localStorage.setItem(KEY, value); } catch { /* private mode */ }
    // A reload is the only way to unload a script that is already running.
    if (value === "no" && consent === "yes") return window.location.reload();
    setConsent(value);
  };

  return (
    <>
      {consent === "yes" && ADSENSE_SLOT && (
        <ins className="adsbygoogle my-8 block min-h-[100px]" data-ad-client={ADSENSE_CLIENT} data-ad-slot={ADSENSE_SLOT} data-ad-format="auto" data-full-width-responsive="true" />
      )}
      {consent === "" ? (
        <div role="dialog" aria-label="Cookies" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-xl border border-white/15 bg-[#0E0E13] p-4 text-sm shadow-2xl">
          <p className="text-zinc-300">
            {pt ? "Podemos usar cookies do Google para exibir anúncios nesta página? " : "May we use Google cookies to show ads on this page? "}
            <a className="underline" href={pt ? "/pt/privacidade" : "/privacy"}>{pt ? "Política de Privacidade" : "Privacy Policy"}</a>
          </p>
          <div className="mt-3 flex gap-2">
            {(["no", "yes"] as const).map((v) => (
              <button key={v} onClick={() => choose(v)} className="flex-1 rounded-full border border-white/20 py-1.5 font-semibold hover:bg-white/10">
                {v === "yes" ? (pt ? "Aceitar" : "Accept") : pt ? "Recusar" : "Decline"}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="my-4 text-center text-xs text-zinc-500">
          <button className="underline" onClick={() => choose(consent === "yes" ? "no" : "yes")}>
            {consent === "yes" ? (pt ? "Retirar consentimento de anúncios" : "Withdraw ad consent") : pt ? "Permitir anúncios" : "Allow ads"}
          </button>
        </p>
      )}
    </>
  );
}
