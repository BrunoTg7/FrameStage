"use client";
import { FileDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { downloadReport } from "@/lib/report";

export default function ReportButtons({ url, require }: { url: string; require: (action: () => void) => void }) {
  const t = useTranslations("report");
  const [busy, setBusy] = useState<"" | "pt" | "en">("");
  const [failed, setFailed] = useState(false);

  const run = async (lang: "pt" | "en") => {
    setBusy(lang);
    setFailed(false);
    try { await downloadReport(url, lang); } catch { setFailed(true); }
    setBusy("");
  };

  return (
    <section className="mt-10 rounded-xl border border-white/10 bg-[#0E0E13] p-5 text-center">
      <h2 className="font-bold">{t("heading")}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-zinc-400">{t("about")}</p>
      <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
        {(["pt", "en"] as const).map((lang) => (
          <button key={lang} disabled={Boolean(busy)} onClick={() => require(() => run(lang))} className="flex items-center justify-center gap-2 rounded-full border border-cyan-400/40 px-5 py-2 text-sm font-semibold text-cyan-300 hover:bg-cyan-400/10 disabled:opacity-50">
            <FileDown size={16} /> {busy === lang ? t("working") : lang === "pt" ? "PDF em português" : "PDF in English"}
          </button>
        ))}
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-rose-400">{failed ? t("failed") : ""}</p>
    </section>
  );
}
