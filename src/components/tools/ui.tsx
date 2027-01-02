"use client";
import { Check, Copy, Download } from "lucide-react";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { useDownloadGate } from "./gate";

export interface ToolProps { lang: Lang }

export const input = "mt-1 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-cyan-400/60";
export const card = "rounded-xl border border-white/10 bg-[#0E0E13] p-4 sm:p-5";
export const primary = "brand-bg inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-40";
export const secondary = "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm hover:bg-white/10";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm text-zinc-300">
      {label}
      {children}
      {hint && <span className="mt-1 block text-xs text-zinc-500">{hint}</span>}
    </label>
  );
}

export function CopyButton({ text, lang }: { text: string; lang: Lang }) {
  const [state, setState] = useState<"" | "ok" | "failed">("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("ok");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState(""), 2500);
  };
  const pt = lang === "pt";
  return (
    <button type="button" onClick={copy} disabled={!text} className={secondary}>
      {state === "ok" ? <Check size={15} /> : <Copy size={15} />}
      {state === "ok" ? (pt ? "Copiado" : "Copied") : state === "failed" ? (pt ? "Selecione e copie" : "Select and copy") : pt ? "Copiar" : "Copy"}
    </button>
  );
}

export function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

export function SaveButton({ blob, name, label }: { blob: () => Blob | Promise<Blob>; name: string; label: string }) {
  const gate = useDownloadGate();
  return (
    <button type="button" className={secondary} onClick={() => gate(async () => save(await blob(), name))}>
      <Download size={15} /> {label}
    </button>
  );
}

export const escapeHtml = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
