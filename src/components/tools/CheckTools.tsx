"use client";
import { AlertTriangle, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useState } from "react";
import { useKept } from "@/lib/keep";
import type { CheckResult, Item } from "@/lib/tools/checks";
import { normalizeUrl } from "@/lib/url";
import { card, input, primary, type ToolProps } from "./ui";

type Kind = CheckResult["kind"];

// [what it means, what to do when it is not right]
const HELP: Record<string, { pt: [string, string, string]; en: [string, string, string] }> = {
  https: { pt: ["Cadeado (HTTPS)", "A conexão é criptografada.", "Ative o HTTPS na hospedagem."], en: ["Padlock (HTTPS)", "The connection is encrypted.", "Turn on HTTPS at your host."] },
  certificate: { pt: ["Certificado válido", "É o documento que garante o cadeado.", "Peça à hospedagem para emitir um certificado válido."], en: ["Valid certificate", "The document behind the padlock.", "Ask your host to issue a valid certificate."] },
  certificateEnd: { pt: ["Dias até o certificado vencer", "Depois de vencido, o navegador avisa que o site não é seguro.", "Renove o certificado ou confira a renovação automática."], en: ["Days until the certificate expires", "Once expired, browsers warn that the site is unsafe.", "Renew it or check automatic renewal."] },
  redirect: { pt: ["Endereço sem cadeado redireciona", "Quem digita http:// é levado para o endereço seguro.", "Configure o redirecionamento de http para https."], en: ["Insecure address redirects", "Visitors typing http:// are sent to the secure one.", "Redirect http to https."] },
  hsts: { pt: ["HSTS", "Manda o navegador usar sempre a conexão segura.", "Envie o cabeçalho Strict-Transport-Security."], en: ["HSTS", "Tells browsers to always use the secure connection.", "Send the Strict-Transport-Security header."] },
  csp: { pt: ["Política de conteúdo (CSP)", "Limita de onde a página pode carregar códigos.", "Peça ao programador para criar uma Content-Security-Policy."], en: ["Content Security Policy", "Limits where the page can load code from.", "Ask your developer for a Content-Security-Policy."] },
  nosniff: { pt: ["Tipo de arquivo protegido", "Impede o navegador de adivinhar o tipo dos arquivos.", "Envie X-Content-Type-Options: nosniff."], en: ["File type protection", "Stops browsers guessing file types.", "Send X-Content-Type-Options: nosniff."] },
  frame: { pt: ["Proteção contra cópia em quadro", "Impede outro site de exibir o seu dentro dele para enganar cliques.", "Defina frame-ancestors ou X-Frame-Options."], en: ["Framing protection", "Stops other sites embedding yours to steal clicks.", "Set frame-ancestors or X-Frame-Options."] },
  referrer: { pt: ["Privacidade de origem", "Controla o que outros sites sabem sobre a página de onde a pessoa veio.", "Envie o cabeçalho Referrer-Policy."], en: ["Referrer privacy", "Controls what other sites learn about the previous page.", "Send a Referrer-Policy header."] },
  robots: { pt: ["robots.txt", "Arquivo com as regras para os buscadores.", "Crie um robots.txt na raiz do site."], en: ["robots.txt", "Rules for search engines.", "Add a robots.txt at the site root."] },
  open: { pt: ["Site liberado para os buscadores", "O robots.txt não bloqueia o site inteiro.", "O robots.txt está bloqueando tudo: remova a linha Disallow: /."], en: ["Open to search engines", "robots.txt does not block the whole site.", "robots.txt blocks everything: remove Disallow: /."] },
  declared: { pt: ["Sitemap informado no robots.txt", "Ajuda os buscadores a achar a lista de páginas.", "Adicione a linha Sitemap: com o endereço completo."], en: ["Sitemap listed in robots.txt", "Helps search engines find the page list.", "Add a Sitemap: line with the full address."] },
  sitemap: { pt: ["Sitemap encontrado", "A lista das páginas do site.", "Crie um sitemap.xml e envie no Google Search Console."], en: ["Sitemap found", "The list of the site's pages.", "Create a sitemap.xml and submit it in Search Console."] },
  count: { pt: ["Itens no sitemap", "Quantos endereços a lista tem (páginas ou outros sitemaps).", "O sitemap está vazio."], en: ["Entries in the sitemap", "How many addresses it lists (pages or other sitemaps).", "The sitemap is empty."] },
};

const ICON = { ok: <CheckCircle2 size={18} className="text-emerald-400" />, warn: <AlertTriangle size={18} className="text-amber-300" />, bad: <XCircle size={18} className="text-rose-400" /> };

function Items({ items, lang }: { items: Item[]; lang: ToolProps["lang"] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => {
        const [title, what, fix] = HELP[item.id][lang];
        return (
          <li key={item.id} className={`${card} flex gap-3`}>
            <span className="shrink-0">{ICON[item.level]}</span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{title}{item.value && ["certificate", "certificateEnd", "count"].includes(item.id) ? <span className="ml-2 font-normal text-zinc-400">{item.value}</span> : null}</p>
              <p className="text-xs text-zinc-400">{what}</p>
              {item.level !== "ok" && <p className="mt-1 text-xs text-amber-200">{lang === "pt" ? "O que fazer:" : "What to do:"} {fix}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Result({ data, lang }: { data: CheckResult; lang: ToolProps["lang"] }) {
  const pt = lang === "pt";
  const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(pt ? "pt-BR" : "en-US", { dateStyle: "long", timeZone: "UTC" }) : pt ? "não informado" : "not published");
  if (data.kind === "security") {
    return (
      <>
        <p className="font-semibold">{data.items.filter((i) => i.level === "ok").length} / {data.items.length} {pt ? "itens certos" : "items right"}</p>
        <Items items={data.items} lang={lang} />
      </>
    );
  }
  if (data.kind === "sitemap") {
    return (
      <>
        <Items items={data.items} lang={lang} />
        {data.sample.length > 0 && <div className={card}><p className="text-sm font-semibold">{pt ? "Primeiros endereços" : "First entries"}</p>{data.sample.map((u) => <p key={u} className="break-all font-mono text-xs text-zinc-400">{u}</p>)}</div>}
      </>
    );
  }
  if (data.kind === "links") {
    const broken = data.links.filter((l) => !l.ok && !l.unsure).length;
    const unsure = data.links.filter((l) => l.unsure).length;
    return (
      <>
        <p className="font-semibold">{broken} {pt ? "quebrados" : "broken"} · {unsure} {pt ? "não confirmados" : "unconfirmed"} · {data.links.length - broken - unsure} OK</p>
        <p className="text-xs text-zinc-500">{pt ? `${data.checked} de ${data.total} links testados.` : `${data.checked} of ${data.total} links tested.`}</p>
        <ul className="space-y-1">
          {data.links.map((l) => (
            <li key={l.url} className={`${card} flex items-center gap-3 !p-3`}>
              <span className="shrink-0">{ICON[l.ok ? "ok" : l.unsure ? "warn" : "bad"]}</span>
              <a href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="min-w-0 flex-1 break-all font-mono text-xs text-zinc-300">{l.url}</a>
              <span className="shrink-0 text-xs text-zinc-500">{l.status || "-"}</span>
            </li>
          ))}
        </ul>
      </>
    );
  }
  return (
    <div className={`${card} text-center`}>
      <p className="font-mono text-sm text-zinc-400">{data.domain}</p>
      <p className="mt-3 text-xs uppercase tracking-widest text-zinc-500">{pt ? "Vence em" : "Expires on"}</p>
      <p className="text-2xl font-extrabold">{day(data.expires)}</p>
      {data.days !== null && <p className={`mt-1 text-sm font-semibold ${data.days < 0 ? "text-rose-400" : data.days < 45 ? "text-amber-300" : "text-emerald-400"}`}>{data.days < 0 ? (pt ? "Já venceu: renove agora" : "Expired: renew now") : pt ? `Faltam ${data.days} dias` : `${data.days} days left`}</p>}
      <p className="mt-3 text-xs text-zinc-400">{pt ? "Registrado em" : "Registered on"}: {day(data.created)}{data.registrar && ` · ${data.registrar}`}</p>
    </div>
  );
}

const ERRORS: Record<string, [string, string]> = {
  invalid: ["Digite um endereço público válido, como seusite.com.br.", "Enter a valid public address, like yoursite.com."],
  limit: ["Muitas verificações seguidas. Tente daqui a uma hora.", "Too many checks in a row. Try again in an hour."],
  notfound: ["Domínio não encontrado no registro, ou a extensão não oferece essa consulta.", "Domain not found, or its registry does not offer this lookup."],
  failed: ["Não foi possível verificar agora. Confira o endereço e tente de novo.", "Could not check it now. Check the address and try again."],
};

function Check({ kind, lang }: ToolProps & { kind: Kind }) {
  const pt = lang === "pt";
  const [address, setAddress] = useKept(`${kind}.address`, "");
  const [busy, setBusy] = useState(false);
  const [data, setData] = useKept<CheckResult | null>(`${kind}.result`, null);
  const [error, setError] = useKept(`${kind}.error`, "");

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = normalizeUrl(address);
    setData(null);
    if (!url) return setError("invalid");
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`/api/tools?${new URLSearchParams({ kind, url })}`);
      const body = await res.json();
      if (res.ok) setData(body as CheckResult);
      else setError(body.error ?? "failed");
    } catch { setError("failed"); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={run} className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <input className={`${input} !mt-0 flex-1 font-mono`} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="seusite.com.br" aria-label="URL" inputMode="url" autoCapitalize="none" spellCheck={false} />
        <button className={primary} disabled={busy}>{busy && <Loader2 size={15} className="animate-spin" />} {busy ? (pt ? "Verificando..." : "Checking...") : pt ? "Verificar" : "Check"}</button>
      </form>
      <p role="alert" className="text-sm text-rose-400">{error ? (ERRORS[error] ?? ERRORS.failed)[pt ? 0 : 1] : ""}</p>
      {data && <Result data={data} lang={lang} />}
    </div>
  );
}

export const Security = (p: ToolProps) => <Check kind="security" {...p} />;
export const Links = (p: ToolProps) => <Check kind="links" {...p} />;
export const Sitemap = (p: ToolProps) => <Check kind="sitemap" {...p} />;
export const Domain = (p: ToolProps) => <Check kind="domain" {...p} />;
