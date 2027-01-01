"use client";
import { CheckCircle2, AlertTriangle, XCircle, Globe, ImageOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { errorCode, getSeo } from "@/lib/audits";
import { seoChecks } from "@/lib/seoChecks";
import type { ApiError, SeoData } from "@/types/audit";

const ICON = {
  ok: <CheckCircle2 size={16} className="text-emerald-400" aria-label="OK" />,
  warn: <AlertTriangle size={16} className="text-amber-400" aria-label="!" />,
  bad: <XCircle size={16} className="text-rose-400" aria-label="X" />,
};
const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** Remote image that falls back when the site refuses to serve it. */
function Remote({ src, fallback, ...props }: { src: string; fallback: React.ReactNode } & React.ImgHTMLAttributes<HTMLImageElement>) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  if (!src || broken) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} {...props} />;
}

export default function SeoPreviewPanel({ url }: { url: string }) {
  const t = useTranslations("seo");
  const common = useTranslations("common");
  const [state, setState] = useState<{ data?: SeoData; error?: ApiError }>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setState({});
    getSeo(url, attempt > 0)
      .then((data) => { if (current) setState({ data }); })
      .catch((e) => { if (current) setState({ error: errorCode(e) }); });
    return () => { current = false; };
  }, [url, attempt]);

  const { data, error } = state;
  if (error)
    return (
      <div className="rounded-xl border border-rose-400/30 bg-rose-400/5 p-6 text-center">
        <p className="text-sm text-rose-300">{common(error)}</p>
        <button onClick={() => setAttempt((n) => n + 1)} className="mt-3 rounded-full border border-white/20 px-4 py-1.5 text-sm hover:bg-white/10">{common("retry")}</button>
      </div>
    );
  if (!data) return <p role="status" className="animate-pulse rounded-xl border border-white/10 bg-[#0E0E13] p-10 text-center text-sm text-zinc-400">{t("loading")}</p>;

  const page = new URL(data.url);
  const crumbs = page.pathname.split("/").filter(Boolean).slice(0, 3);
  const title = data.title || t("noTitle");
  const description = data.description ? cut(data.description, 160) : t("noDescription");
  const rows = seoChecks(data);

  const right = rows.filter((r) => r.level === "ok").length;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-cyan-400/25 bg-cyan-400/5 p-4 lg:col-span-2">
        <p className="text-sm leading-relaxed text-zinc-200">{t("about")}</p>
        <p className="mt-2 text-lg font-bold">{t("summary", { ok: right, total: rows.length })}</p>
      </div>
      <section className="min-w-0">
        <h3 className="mb-2 text-xs uppercase tracking-widest text-zinc-500">{t("google")}</h3>
        <div className="rounded-xl bg-white p-4 font-[Arial,sans-serif] text-left">
          <div className="flex items-center gap-3">
            <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-zinc-100">
              <Remote src={data.favicon} width={18} height={18} fallback={<Globe size={16} className="text-zinc-500" />} />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm text-[#202124]">{data.ogSiteName || page.hostname}</span>
              <span className="block truncate text-xs text-[#4d5156]">{[page.origin, ...crumbs].join(" › ")}</span>
            </span>
          </div>
          <p className="mt-2 text-xl leading-snug text-[#1a0dab]">{cut(title, 60)}</p>
          <p className="mt-1 break-words text-sm leading-relaxed text-[#4d5156]">{description}</p>
        </div>

        <h3 className="mb-2 mt-6 text-xs uppercase tracking-widest text-zinc-500">{t("whatsapp")}</h3>
        <div className="rounded-xl bg-[#0b141a] p-4">
          <div className="ml-auto w-[min(20rem,100%)] rounded-lg rounded-tr-none bg-[#005c4b] p-1 text-left">
            <div className="overflow-hidden rounded-md bg-[#025144]">
              <Remote
                src={data.ogImage}
                className="aspect-video w-full object-cover"
                fallback={<div className="grid aspect-video w-full place-items-center gap-2 bg-[#0e3b33] p-4 text-center text-xs text-emerald-100/60"><ImageOff size={28} />{t("noImage")}</div>}
              />
              <div className="p-2">
                <p className="line-clamp-2 text-sm font-semibold text-[#e9edef]">{data.ogTitle || title}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-[#e9edef]/70">{data.ogDescription || data.description}</p>
                <p className="mt-0.5 text-xs text-[#e9edef]/50">{page.hostname}</p>
              </div>
            </div>
            <p className="break-all px-1.5 pt-1.5 text-sm text-[#53bdeb]">{data.url}</p>
            <p className="px-1.5 text-right text-[10px] text-[#e9edef]/60">12:00 ✓✓</p>
          </div>
        </div>
      </section>

      <section className="min-w-0">
        <h3 className="mb-2 text-xs uppercase tracking-widest text-zinc-500">{t("checklist")}</h3>
        <ul className="divide-y divide-white/8 rounded-xl border border-white/10 bg-[#0E0E13]">
          {rows.map(({ id: name, level, key, values, raw }) => {
            const note = name === "viewport" && raw ? raw : `${t(key, values)}${raw ? `: ${raw}` : ""}`;
            return (
            <li key={name} data-check={name} data-level={level} className="px-4 py-3 text-sm">
              <div className="flex items-center gap-3">
                {ICON[level]}
                <span className="shrink-0 font-semibold">{t(`check.${name}`)}</span>
                <span className="ml-auto min-w-0 break-words text-right text-xs text-zinc-400">{note}</span>
              </div>
              <p className="mt-1 pl-7 text-xs leading-relaxed text-zinc-400">{t(`help.${name}.what`)}</p>
              {level !== "ok" && (
                <p className="mt-1 pl-7 text-xs leading-relaxed text-amber-200/90"><strong>{t("fixLabel")}</strong> {t(`help.${name}.fix`)}</p>
              )}
            </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-zinc-500">{t("note")}</p>
      </section>
    </div>
  );
}
