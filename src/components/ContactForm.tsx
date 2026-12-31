"use client";
import { useState } from "react";

const text = {
  pt: { name: "Seu nome", email: "Seu e-mail", company: "Empresa ou marca (opcional)", message: "O que você quer anunciar?", send: "Enviar", sending: "Enviando…", ok: "Mensagem enviada. Vamos responder por e-mail.", invalid: "Preencha nome, e-mail válido e uma mensagem com pelo menos 10 caracteres.", limit: "Muitas mensagens. Tente mais tarde.", failed: "Não foi possível enviar. Use os contatos abaixo." },
  en: { name: "Your name", email: "Your email", company: "Company or brand (optional)", message: "What would you like to advertise?", send: "Send", sending: "Sending…", ok: "Message sent. We will reply by email.", invalid: "Enter your name, a valid email and a message of at least 10 characters.", limit: "Too many messages. Try again later.", failed: "Could not send. Use the contacts below." },
};

export default function ContactForm({ lang }: { lang: "en" | "pt" }) {
  const t = text[lang];
  const [status, setStatus] = useState<"" | "sending" | "ok" | "invalid" | "limit" | "failed">("");
  const input = "w-full rounded-lg border border-white/15 bg-[#0E0E13] px-3 py-2 text-sm outline-none focus:border-cyan-400/60";

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      setStatus(res.ok ? "ok" : res.status === 400 ? "invalid" : res.status === 429 ? "limit" : "failed");
      if (res.ok) form.reset();
    } catch {
      setStatus("failed");
    }
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-3">
      <input name="name" required maxLength={80} placeholder={t.name} aria-label={t.name} className={input} />
      <input name="email" type="email" required maxLength={120} placeholder={t.email} aria-label={t.email} className={input} />
      <input name="company" maxLength={100} placeholder={t.company} aria-label={t.company} className={input} />
      <textarea name="message" required minLength={10} maxLength={1500} rows={5} placeholder={t.message} aria-label={t.message} className={input} />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
      <button disabled={status === "sending"} className="brand-bg rounded-full px-6 py-2 text-sm font-semibold text-black disabled:opacity-50">
        {status === "sending" ? t.sending : t.send}
      </button>
      <p role="status" className={`text-sm ${status === "ok" ? "text-emerald-400" : "text-rose-400"}`}>{status && status !== "sending" ? t[status] : ""}</p>
    </form>
  );
}
