"use client";
import { Terminal, X } from "lucide-react";
import { useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";

const text = {
  pt: {
    button: "Testar localhost", title: "Testar um site em localhost", close: "Fechar",
    port: "Porta do seu projeto", direct: "1. Com o servidor ligado, teste direto", test: "Testar",
    note: "O navegador pode pedir permissão de acesso à rede local. Alguns, como o Safari, podem bloquear.",
    tunnel: "2. Tela em branco ou está no celular? Use um túnel",
    run: "No computador do projeto, rode o comando abaixo e cole aqui o endereço https://….trycloudflare.com que aparecer.",
    copy: "Copiar comando", copied: "Copiado",
    warn: "Quem tiver o link acessa seu projeto. Feche o túnel (Ctrl+C) ao terminar. Se o Vite recusar o endereço, adicione .trycloudflare.com em server.allowedHosts.",
  },
  en: {
    button: "Test localhost", title: "Test a site on localhost", close: "Close",
    port: "Your project's port", direct: "1. With your server running, test it directly", test: "Test",
    note: "Your browser may ask for local network permission. Some, such as Safari, may block it.",
    tunnel: "2. Blank screen, or on your phone? Use a tunnel",
    run: "On the computer running the project, run the command below and paste here the https://….trycloudflare.com address it prints.",
    copy: "Copy command", copied: "Copied",
    warn: "Anyone with the link can reach your project. Close the tunnel (Ctrl+C) when done. If Vite refuses the address, add .trycloudflare.com to server.allowedHosts.",
  },
};

export default function LocalhostHelp({ lang, onTest }: { lang: Lang; onTest: (url: string) => void }) {
  const t = text[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const [port, setPort] = useState("3000");
  const [copied, setCopied] = useState(false);
  const valid = Number(port) >= 1 && Number(port) <= 65535;
  const command = `npx cloudflared tunnel --url http://localhost:${valid ? port : "3000"}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* the command stays selectable */ }
  };

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} aria-label={t.button} title={t.button} className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1.5 text-xs hover:border-white/30">
        <Terminal size={14} />
        <span className="hidden min-[400px]:inline sm:hidden lg:inline">{t.button}</span>
      </button>

      <dialog ref={dialog} aria-label={t.title} className="m-auto max-h-[90dvh] w-[min(32rem,calc(100%-1.5rem))] rounded-2xl border border-white/15 bg-[#0E0E13] p-5 text-sm text-zinc-300 backdrop:bg-black/70">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white">{t.title}</h2>
          <button onClick={() => dialog.current?.close()} aria-label={t.close} className="p-1 hover:text-white"><X size={18} /></button>
        </div>
        <label className="mt-4 flex items-center justify-between gap-3">
          {t.port}
          <input value={port} onChange={(e) => setPort(e.target.value.replace(/\D/g, "").slice(0, 5))} inputMode="numeric" className="w-24 rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 font-mono" />
        </label>
        <h3 className="mt-5 font-semibold text-white">{t.direct}</h3>
        <button disabled={!valid} onClick={() => { dialog.current?.close(); onTest(`http://localhost:${port}`); }} className="brand-bg mt-2 rounded-full px-4 py-1.5 font-semibold text-black disabled:opacity-40">
          {t.test} localhost:{port}
        </button>
        <p className="mt-2 text-xs text-zinc-500">{t.note}</p>
        <h3 className="mt-5 font-semibold text-white">{t.tunnel}</h3>
        <p className="mt-1">{t.run}</p>
        <code className="mt-2 block select-all break-all rounded-lg bg-black/50 p-3 font-mono text-xs text-cyan-300">{command}</code>
        <button onClick={copy} className="mt-2 rounded-full border border-white/20 px-3 py-1 text-xs hover:bg-white/10">{copied ? t.copied : t.copy}</button>
        <p className="mt-3 text-xs text-amber-300/80">{t.warn}</p>
      </dialog>
    </>
  );
}
