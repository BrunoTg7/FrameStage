import { AD_NETWORK, SPONSOR } from "@/lib/site";

/**
 * Showroom slot for a direct sponsor or affiliate banner.
 * Do NOT put AdSense here: Google forbids its ads on pages that frame third-party sites.
 */
export default function AdSlot({ format, label }: { format: "horizontal" | "rectangle"; label: string }) {
  if (AD_NETWORK || !SPONSOR.url || !SPONSOR.image) return null;
  const size = format === "horizontal" ? "max-w-[728px]" : "max-w-[300px]";
  return (
    <aside aria-label={label} className={`mx-auto my-8 w-full text-center ${size}`}>
      <p className="mb-1 text-[11px] uppercase tracking-widest text-zinc-500">{label}</p>
      <a href={SPONSOR.url} target="_blank" rel="sponsored noopener noreferrer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SPONSOR.image} alt={SPONSOR.name} className="mx-auto h-auto max-w-full rounded-xl border border-white/10" />
      </a>
    </aside>
  );
}
