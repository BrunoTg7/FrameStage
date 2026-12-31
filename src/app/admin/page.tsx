"use client";
import { useCallback, useEffect, useState } from "react";
import type { Ad, Place } from "@/lib/ads";
import type { Lead } from "@/lib/store";

const empty: Ad = { id: "", title: "", link: "", media: "", type: "image", places: ["showroom"], weight: 1, active: true, start: "", end: "" };
const input = "w-full rounded-lg border border-white/15 bg-[#0E0E13] px-3 py-2 text-sm";
const button = "rounded-full border border-white/20 px-4 py-1.5 text-sm hover:bg-white/10";

export default function Admin() {
  const [logged, setLogged] = useState<boolean | null>(null);
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [ads, setAds] = useState<Ad[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [draft, setDraft] = useState<Ad>(empty);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const call = useCallback(async (url: string, init?: RequestInit) => {
    const res = await fetch(url, init);
    const data = (await res.json().catch(() => ({}))) as { error?: string; ads?: Ad[]; leads?: Lead[] };
    if (res.status === 401 && !url.endsWith("/login")) setLogged(false);
    setMessage(res.ok ? "" : data.error ?? "Algo deu errado.");
    if (data.ads) setAds(data.ads);
    if (data.leads) setLeads(data.leads);
    return { status: res.status, ok: res.ok };
  }, []);

  const loadAll = useCallback(async () => {
    const res = await call("/api/admin/leads");
    setLogged(res.status !== 401);
    if (res.status === 401) return setMessage("");
    await call("/api/admin/ads");
  }, [call]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await call("/api/admin/login", { method: "POST", body: JSON.stringify({ user, password }) });
    if (res.ok) { setPassword(""); await loadAll(); }
  };

  const send = async (file: File) => {
    setBusy(true);
    setMessage("Enviando arquivo…");
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json()) as { media?: string; error?: string };
      if (data.media) setDraft((d) => ({ ...d, media: data.media!, type: file.type.startsWith("video/") ? "video" : "image" }));
      setMessage(data.media ? "Arquivo salvo em public/ads. Agora salve o anúncio." : data.error ?? "Falha no envio.");
    } catch {
      setMessage("Falha no envio.");
    }
    setBusy(false);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await call("/api/admin/ads", { method: "POST", body: JSON.stringify(draft) });
    if (res.ok) { setDraft(empty); setMessage("Salvo. O site atualiza em até 1 minuto."); }
  };

  const set = <K extends keyof Ad>(key: K, value: Ad[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const togglePlace = (p: Place) => set("places", draft.places.includes(p) ? draft.places.filter((x) => x !== p) : [...draft.places, p]);

  if (logged === null) return <p className="p-8 text-sm text-zinc-500">Carregando…</p>;
  if (!logged) {
    return (
      <form onSubmit={login} className="mx-auto mt-32 max-w-xs space-y-3 px-4">
        <h1 className="text-xl font-bold">Painel do FrameStage</h1>
        <input autoComplete="username" placeholder="Usuário" aria-label="Usuário" value={user} onChange={(e) => setUser(e.target.value)} className={input} />
        <input type="password" autoComplete="current-password" placeholder="Senha" aria-label="Senha" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        <button className="brand-bg w-full rounded-full py-2 font-semibold text-black">Entrar</button>
        <p role="alert" className="text-sm text-rose-400">{message}</p>
      </form>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Meus anúncios</h1>
        <button className={button} onClick={async () => { await call("/api/admin/login", { method: "DELETE" }); setLogged(false); }}>Sair</button>
      </div>
      <p role="alert" className="mt-2 min-h-5 text-sm text-amber-300">{message}</p>

      <form onSubmit={save} className="mt-2 space-y-3 rounded-xl border border-white/10 p-4">
        <input className={input} required placeholder="Nome do anúncio" value={draft.title} onChange={(e) => set("title", e.target.value)} />
        <input className={input} required placeholder="Link de destino (https://…)" value={draft.link} onChange={(e) => set("link", e.target.value)} />
        <label className="block text-sm text-zinc-400">
          Enviar foto ou vídeo (até 20 MB)
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" disabled={busy} onChange={(e) => e.target.files?.[0] && send(e.target.files[0])} className="mt-1 block w-full text-sm" />
        </label>
        <div className="flex gap-2">
          <input className={input} required placeholder="…ou o endereço (/ads/video.mp4 ou https://…)" value={draft.media} onChange={(e) => set("media", e.target.value)} />
          <select aria-label="Tipo" className="rounded-lg border border-white/15 bg-[#0E0E13] px-2 text-sm" value={draft.type} onChange={(e) => set("type", e.target.value as Ad["type"])}>
            <option value="image">Foto</option>
            <option value="video">Vídeo</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          {([["showroom", "Entre os aparelhos"], ["guide", "Guia (junto do AdSense)"], ["advertise", "Página anunciar"]] as const).map(([p, label]) => (
            <label key={p} className="flex items-center gap-2"><input type="checkbox" checked={draft.places.includes(p)} onChange={() => togglePlace(p)} />{label}</label>
          ))}
          <label className="flex items-center gap-2"><input type="checkbox" checked={draft.active} onChange={(e) => set("active", e.target.checked)} />Ativo</label>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs text-zinc-400">
          <label>Começa<input type="date" className={input} value={draft.start} onChange={(e) => set("start", e.target.value)} /></label>
          <label>Termina<input type="date" className={input} value={draft.end} onChange={(e) => set("end", e.target.value)} /></label>
          <label>Peso (1 a 10)<input type="number" min={1} max={10} className={input} value={draft.weight} onChange={(e) => set("weight", Number(e.target.value))} /></label>
        </div>
        <div className="flex gap-2">
          <button disabled={busy} className="brand-bg rounded-full px-5 py-1.5 text-sm font-semibold text-black">{draft.id ? "Salvar alterações" : "Adicionar anúncio"}</button>
          {draft.id && <button type="button" className={button} onClick={() => setDraft(empty)}>Cancelar</button>}
        </div>
      </form>

      <ul className="mt-6 space-y-2">
        {ads.map((ad) => (
          <li key={ad.id} className="flex items-center gap-3 rounded-xl border border-white/10 p-3">
            {ad.type === "video" ? <video src={ad.media} muted className="h-12 w-20 object-cover" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={ad.media} alt="" className="h-12 w-20 object-cover" />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{ad.title}</p>
              <p className="text-xs text-zinc-500">{ad.active ? "Ativo" : "Pausado"} · peso {ad.weight}{ad.end && ` · até ${ad.end.split("-").reverse().join("/")}`}</p>
            </div>
            <button className={button} onClick={() => setDraft(ad)}>Editar</button>
            <button className={button} onClick={() => confirm(`Excluir "${ad.title}"?`) && call(`/api/admin/ads?id=${ad.id}`, { method: "DELETE" })}>Excluir</button>
          </li>
        ))}
        {!ads.length && <li className="text-sm text-zinc-500">Nenhum anúncio ainda.</li>}
      </ul>

      <h2 className="mt-10 text-xl font-bold">Quem quer anunciar</h2>
      <ul className="mt-3 space-y-2">
        {leads.map((lead) => (
          <li key={lead.id} className="rounded-xl border border-white/10 p-3 text-sm">
            <p className="font-semibold">{lead.name} {lead.company && `· ${lead.company}`}</p>
            <a href={`mailto:${lead.email}`} className="text-cyan-300 underline">{lead.email}</a>
            <p className="mt-1 whitespace-pre-wrap text-zinc-400">{lead.message}</p>
            <div className="mt-2 flex items-center justify-between text-xs text-zinc-500">
              {new Date(lead.date).toLocaleString("pt-BR")}
              <button className={button} onClick={() => confirm("Excluir este contato?") && call(`/api/admin/leads?id=${lead.id}`, { method: "DELETE" })}>Excluir</button>
            </div>
          </li>
        ))}
        {!leads.length && <li className="text-sm text-zinc-500">Nenhum contato ainda.</li>}
      </ul>
    </main>
  );
}
