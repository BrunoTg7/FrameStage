"use client";
import { Download } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { useKept } from "@/lib/keep";
import { amountMask, amountValue, cnpjMask, cpfMask, money, phoneMask } from "@/lib/tools/format";
import { useDownloadGate } from "./gate";
import { pixCode, pixKey, whatsappLink, wifiText, type PixKind } from "@/lib/tools/payloads";
import { card, CopyButton, Field, input, secondary, type ToolProps } from "./ui";

function Qr({ value, file, lang, children }: { value: string; file: string; lang: ToolProps["lang"]; children?: React.ReactNode }) {
  const [image, setImage] = useState("");
  const pt = lang === "pt";
  const gate = useDownloadGate();
  const download = () => {
    const a = document.createElement("a");
    a.href = image;
    a.download = file;
    a.click();
  };
  useEffect(() => {
    let current = true;
    if (!value) return setImage("");
    QRCode.toDataURL(value, { width: 1000, margin: 4, errorCorrectionLevel: "M" })
      .then((url) => { if (current) setImage(url); })
      .catch(() => { if (current) setImage(""); });
    return () => { current = false; };
  }, [value]);

  return (
    <div className={`${card} text-center`}>
      {image ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="QR Code" className="mx-auto w-full max-w-[260px] rounded-lg" />
          {children}
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => gate(download)} className={secondary}><Download size={15} /> {pt ? "Baixar QR" : "Download QR"}</button>
            <CopyButton text={value} lang={lang} />
          </div>
        </>
      ) : (
        <p className="py-16 text-sm text-zinc-500">{pt ? "Preencha os campos para gerar o QR Code." : "Fill in the fields to generate the QR code."}</p>
      )}
    </div>
  );
}

const Layout = ({ form, result }: { form: React.ReactNode; result: React.ReactNode }) => (
  <div className="grid items-start gap-4 md:grid-cols-2">
    <div className={`${card} space-y-3`}>{form}</div>
    {result}
  </div>
);

export function Whatsapp({ lang }: ToolProps) {
  const pt = lang === "pt";
  const [phone, setPhone] = useKept("whatsapp.phone", "");
  const [message, setMessage] = useKept("whatsapp.message", "");
  const link = whatsappLink(phone, message);
  return (
    <Layout
      form={<>
        <Field label={pt ? "Número com DDD" : "Phone number with country code"}><input className={input} inputMode="tel" value={phone} onChange={(e) => setPhone(phoneMask(e.target.value))} placeholder="(79) 99999-9999" /></Field>
        <Field label={pt ? "Mensagem pronta (opcional)" : "Pre-filled message (optional)"}><textarea className={input} rows={4} maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={pt ? "Olá! Vi o cardápio e quero fazer um pedido." : "Hi! I saw your menu and want to order."} /></Field>
      </>}
      result={<Qr value={link} file="qr-whatsapp.png" lang={lang}><p className="mt-3 break-all font-mono text-xs text-cyan-300">{link}</p></Qr>}
    />
  );
}

export function Wifi({ lang }: ToolProps) {
  const pt = lang === "pt";
  const [ssid, setSsid] = useKept("wifi.ssid", "");
  const [password, setPassword] = useKept("wifi.password", "");
  const [security, setSecurity] = useKept<"WPA" | "WEP" | "nopass">("wifi.security", "WPA");
  const [hidden, setHidden] = useKept("wifi.hidden", false);
  const ready = ssid && (security === "nopass" || password);
  return (
    <Layout
      form={<>
        <Field label={pt ? "Nome da rede" : "Network name"}><input className={input} value={ssid} maxLength={32} onChange={(e) => setSsid(e.target.value)} autoComplete="off" /></Field>
        <Field label={pt ? "Segurança" : "Security"}>
          <select className={input} value={security} onChange={(e) => setSecurity(e.target.value as typeof security)}>
            <option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">{pt ? "Sem senha" : "No password"}</option>
          </select>
        </Field>
        {security !== "nopass" && <Field label={pt ? "Senha" : "Password"}><input className={input} value={password} maxLength={63} onChange={(e) => setPassword(e.target.value)} autoComplete="off" /></Field>}
        <label className="flex items-center gap-2 text-sm text-zinc-300"><input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} /> {pt ? "A rede é oculta" : "Hidden network"}</label>
      </>}
      result={<Qr value={ready ? wifiText({ ssid, password, security, hidden }) : ""} file="qr-wifi.png" lang={lang}><p className="mt-3 break-all text-sm font-semibold">{ssid}</p></Qr>}
    />
  );
}

const PLACEHOLDER: Record<PixKind, string> = { cpf: "000.000.000-00", cnpj: "00.000.000/0001-00", phone: "(79) 99999-9999", email: "nome@exemplo.com", random: "123e4567-e12b-12d3-a456-426655440000" };

export function Pix({ lang }: ToolProps) {
  const pt = lang === "pt";
  const [kind, setKind] = useKept<PixKind>("pix.kind", "phone");
  const [key, setKey] = useKept("pix.key", "");
  const [name, setName] = useKept("pix.name", "");
  const [city, setCity] = useKept("pix.city", "");
  const [amount, setAmount] = useKept("pix.amount", "");
  const [txid, setTxid] = useKept("pix.txid", "");
  const mask = { cpf: cpfMask, cnpj: cnpjMask, phone: phoneMask, email: String, random: String }[kind];
  const valid = pixKey(kind, key);
  const value = amountValue(amount);
  const code = valid ? pixCode({ key: valid, name, city, amount: value, txid }) : "";
  const labels: Record<PixKind, string> = { cpf: "CPF", cnpj: "CNPJ", phone: pt ? "Celular" : "Phone", email: "E-mail", random: pt ? "Chave aleatória" : "Random key" };
  return (
    <Layout
      form={<>
        <Field label={pt ? "Tipo de chave" : "Key type"}>
          <select className={input} value={kind} onChange={(e) => { setKind(e.target.value as PixKind); setKey(""); }}>
            {(Object.keys(labels) as PixKind[]).map((k) => <option key={k} value={k}>{labels[k]}</option>)}
          </select>
        </Field>
        <Field label={pt ? "Sua chave Pix" : "Your Pix key"}><input className={input} value={key} onChange={(e) => setKey(mask(e.target.value))} placeholder={PLACEHOLDER[kind]} /></Field>
        {key && !valid && <p role="alert" className="text-xs text-rose-400">{pt ? "A chave não combina com o tipo escolhido." : "The key does not match the chosen type."}</p>}
        <Field label={pt ? "Nome de quem recebe" : "Recipient name"} hint={pt ? "Até 25 letras, sem acentos no código." : "Up to 25 characters."}><input className={input} value={name} maxLength={25} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label={pt ? "Cidade" : "City"}><input className={input} value={city} maxLength={15} onChange={(e) => setCity(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={pt ? "Valor (opcional)" : "Amount (optional)"}><input className={input} inputMode="numeric" value={amount} onChange={(e) => setAmount(amountMask(e.target.value))} placeholder="25,00" /></Field>
          <Field label={pt ? "Identificador (opcional)" : "Reference (optional)"}><input className={input} value={txid} maxLength={25} onChange={(e) => setTxid(e.target.value)} placeholder="PEDIDO12" /></Field>
        </div>
      </>}
      result={
        <Qr value={code} file="qr-pix.png" lang={lang}>
          <p className="mt-3 text-sm font-semibold">{value ? money(value) : pt ? "Quem paga digita o valor" : "Payer types the amount"}</p>
          <p data-testid="pix-code" className="mt-2 break-all rounded-lg bg-black/40 p-2 text-left font-mono text-[11px] text-zinc-400">{code}</p>
          <p className="mt-2 text-xs text-amber-300/90">{pt ? "Antes de divulgar, leia no app do seu banco e confira o nome de quem recebe." : "Before sharing, scan it with your bank app and check the recipient name."}</p>
        </Qr>
      }
    />
  );
}
