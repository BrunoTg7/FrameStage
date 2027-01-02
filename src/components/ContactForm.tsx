"use client";
import { useState } from "react";
import { useKept } from "@/lib/keep";
import { EMAIL, WHATSAPP } from "@/lib/site";

const text = {
  pt: { name: "Seu nome", email: "Seu e-mail", company: "Empresa ou marca (opcional)", message: "O que você quer anunciar?", send: "Enviar", whats: "Enviar pelo WhatsApp", mail: "Enviar por e-mail", opened: "Abrimos o app com a mensagem pronta. Toque em enviar para concluir.", head: "Quero anunciar no FrameStage", sending: "Enviando…", ok: "Mensagem enviada. Vamos responder por e-mail.", invalid: "Preencha nome, e-mail válido e uma mensagem com pelo menos 10 caracteres.", limit: "Muitas mensagens. Tente mais tarde.", failed: "Não foi possível enviar. Use os contatos abaixo." },
  en: { name: "Your name", email: "Your email", company: "Company or brand (optional)", message: "What would you like to advertise?", send: "Send", whats: "Send on WhatsApp", mail: "Send by email", opened: "We opened the app with your message ready. Press send there to finish.", head: "I want to advertise on FrameStage", sending: "Sending…", ok: "Message sent. We will reply by email.", invalid: "Enter your name, a valid email and a message of at least 10 characters.", limit: "Too many messages. Try again later.", failed: "Could not send. Use the contacts below." },
};

export default function ContactForm({ lang }: { lang: "en" | "pt" }) {
  const t = text[lang];
  const [status, setStatus] = useState<"" | "sending" | "opened" | "ok" | "invalid" | "limit" | "failed">("");
  const [fields, setFields] = useKept<Record<string, string>>("contact", {});
  const bind = (name: string) => ({ name, value: fields[name] ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { const value = e.target.value; setFields((f) => ({ ...f, [name]: value })); } });
  const input = "w-full rounded-lg border border-white/15 bg-[#0E0E13] px-3 py-2 text-sm outline-none focus:border-cyan-400/60";

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (data.website) return; // honeypot
    if (WHATSAPP || EMAIL) {
      const body = [t.head, `${t.name}: ${data.name}`, `${t.email}: ${data.email}`, ...(data.company ? [`${t.company}: ${data.company}`] : []), "", data.message].join("\n");
      // Must run inside the click, or the browser blocks the new window.
      if (WHATSAPP) {
        const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(body)}`;
        const tab = window.open(url, "_blank");
        if (tab) tab.opener = null;
        else window.location.href = url;
      } else {
        window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(t.head)}&body=${encodeURIComponent(body)}`;
      }
      // Also keep a copy in /admin when the server can store it.
      void fetch("/api/contact", { method: "POST", body: JSON.stringify(data), keepalive: true }).catch(() => {});
      return setStatus("opened");
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", body: JSON.stringify(data) });
      setStatus(res.ok ? "ok" : res.status === 400 ? "invalid" : res.status === 429 ? "limit" : "failed");
      if (res.ok) setFields({});
    } catch {
      setStatus("failed");
    }
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-3">
      <input {...bind("name")} required maxLength={80} placeholder={t.name} aria-label={t.name} className={input} />
      <input {...bind("email")} type="email" required maxLength={120} placeholder={t.email} aria-label={t.email} className={input} />
      <input {...bind("company")} maxLength={100} placeholder={t.company} aria-label={t.company} className={input} />
      <textarea {...bind("message")} required minLength={10} maxLength={1500} rows={5} placeholder={t.message} aria-label={t.message} className={input} />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
      <button disabled={status === "sending"} className="brand-bg rounded-full px-6 py-2 text-sm font-semibold text-black disabled:opacity-50">
        {status === "sending" ? t.sending : WHATSAPP ? t.whats : EMAIL ? t.mail : t.send}
      </button>
      <p role="status" className={`text-sm ${status === "ok" || status === "opened" ? "text-emerald-400" : "text-rose-400"}`}>{status && status !== "sending" ? t[status] : ""}</p>
    </form>
  );
}
