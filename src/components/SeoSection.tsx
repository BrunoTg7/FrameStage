import { DEVICES } from "@/lib/devices";
import type { Dict, Lang } from "@/lib/i18n";
import OwnAd from "./OwnAd";

export default function SeoSection({ t, lang }: { t: Dict; lang: Lang }) {
  return (
    <section className="mx-auto max-w-3xl border-t border-white/10 py-16">
      <h2 className="text-2xl font-bold tracking-tight">{t.seoTitle}</h2>
      <div className="mt-6 overflow-x-auto rounded-xl border border-white/8 bg-[#0E0E13]">
        <table className="w-full text-left text-sm">
          <thead className="text-zinc-500">
            <tr>{t.table.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {Object.values(DEVICES).map((d) => (
              <tr key={d.id} className="border-t border-white/8">
                <td className="px-4 py-2.5">{d.name}</td>
                <td className="whitespace-nowrap px-4 py-2.5 font-mono text-cyan-300">{d.width} × {d.height}</td>
                <td className="px-4 py-2.5 text-zinc-400">{t.categories[d.kind]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <OwnAd place="showroom" index={2} lang={lang} />
      <h2 className="text-xl font-bold">{t.faqTitle}</h2>
      {t.faq.map(([q, a]) => (
        <details key={q} className="mt-3 rounded-xl border border-white/8 bg-[#0E0E13] p-4">
          <summary className="cursor-pointer text-sm font-semibold">{q}</summary>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{a}</p>
        </details>
      ))}
      <div className="mt-10 rounded-2xl border border-white/10 bg-[#0E0E13] p-6 text-center">
        <h2 className="text-xl font-bold tracking-tight">{t.ctaTitle}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">{t.ctaBody}</p>
        <a href={lang === "en" ? "/guide" : "/pt/guia"} className="brand-bg mt-4 inline-block rounded-full px-5 py-2 text-sm font-semibold text-black opacity-90 hover:opacity-100">{t.ctaCta}</a>
      </div>
    </section>
  );
}
