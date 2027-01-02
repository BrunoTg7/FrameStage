"use client";
import { useEffect, useState } from "react";
import { useKept } from "@/lib/keep";
import { phoneMask } from "@/lib/tools/format";
import { whatsappLink } from "@/lib/tools/payloads";
import { card, CopyButton, escapeHtml as esc, Field, input, SaveButton, type ToolProps } from "./ui";

const webUrl = (raw: string) => {
  const value = raw.trim();
  if (!value) return "";
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(value) ? value : `https://${value}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes(".") ? url.href : "";
  } catch { return ""; }
};

/** 1200×630 cover drawn from the title, on the brand color chosen by the visitor. */
function cover(title: string, subtitle: string, color: string): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1200, 630);
  const shade = ctx.createLinearGradient(0, 0, 1200, 630);
  shade.addColorStop(0, "rgba(0,0,0,0.05)");
  shade.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = "#fff";
  const wrap = (text: string, font: string, max: number) => {
    ctx.font = font;
    const lines: string[] = [];
    for (const word of text.split(/\s+/)) {
      const next = lines.length ? `${lines.at(-1)} ${word}` : word;
      if (lines.length && ctx.measureText(next).width <= 1040) lines[lines.length - 1] = next;
      else lines.push(word);
    }
    return lines.slice(0, max);
  };
  let y = 220;
  for (const line of wrap(title, "bold 72px sans-serif", 3)) { ctx.fillText(line, 80, y, 1040); y += 88; }
  ctx.globalAlpha = 0.85;
  y += 10;
  for (const line of wrap(subtitle, "42px sans-serif", 2)) { ctx.fillText(line, 80, y, 1040); y += 56; }
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.9));
}

export function Meta({ lang }: ToolProps) {
  const pt = lang === "pt";
  const [title, setTitle] = useKept("meta.title", "");
  const [description, setDescription] = useKept("meta.description", "");
  const [address, setAddress] = useKept("meta.address", "");
  const [color, setColor] = useKept("meta.color", "#1d4ed8");
  const [image, setImage] = useState("");
  const url = webUrl(address);

  useEffect(() => {
    let current = true;
    let made = "";
    if (!title) return setImage("");
    void cover(title, description, color).then((b) => { if (current) { made = URL.createObjectURL(b); setImage(made); } });
    return () => { current = false; if (made) URL.revokeObjectURL(made); };
  }, [title, description, color]);

  const picture = url ? new URL("/capa.jpg", url).href : "https://SEU-SITE.com.br/capa.jpg";
  const code = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    url && `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    url && `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(picture)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="viewport" content="width=device-width, initial-scale=1">`,
  ].filter(Boolean).join("\n");
  const counter = (n: number, min: number, max: number) => <span className={n >= min && n <= max ? "text-emerald-400" : "text-amber-300"}>{n} {pt ? "caracteres" : "characters"} ({min} {pt ? "a" : "to"} {max})</span>;

  return (
    <div className="space-y-4">
      <div className={`${card} space-y-3`}>
        <Field label={pt ? "Título" : "Title"}><input className={input} value={title} maxLength={90} onChange={(e) => setTitle(e.target.value)} placeholder={pt ? "Café da Praça: bolos caseiros em Itabaiana" : "Corner Café: homemade cakes"} /></Field>
        <p className="text-xs">{counter(title.length, 10, 60)}</p>
        <Field label={pt ? "Descrição" : "Description"}><textarea className={input} rows={3} value={description} maxLength={250} onChange={(e) => setDescription(e.target.value)} /></Field>
        <p className="text-xs">{counter(description.length, 70, 160)}</p>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <Field label={pt ? "Endereço do site" : "Website address"}><input className={input} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="seusite.com.br" /></Field>
          <Field label={pt ? "Cor da capa" : "Cover color"}><input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="mt-1 h-10 w-24 bg-transparent" /></Field>
        </div>
      </div>
      {title && (
        <>
          <div className="rounded-xl bg-white p-4 text-left">
            <p className="truncate text-xs text-[#4d5156]">{url || "https://seusite.com.br"}</p>
            <p className="truncate text-lg text-[#1a0dab]">{title}</p>
            <p className="line-clamp-2 text-sm text-[#4d5156]">{description}</p>
          </div>
          {image && (
            <div className={`${card} text-center`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" className="mx-auto w-full max-w-md rounded-lg" />
              <div className="mt-3"><SaveButton blob={() => cover(title, description, color)} name="capa.jpg" label={pt ? "Baixar imagem (capa.jpg)" : "Download image (capa.jpg)"} /></div>
              <p className="mt-2 text-xs text-zinc-500">{pt ? "Envie o arquivo capa.jpg para a raiz do site." : "Upload capa.jpg to the site root."}</p>
            </div>
          )}
          <div className={card}>
            <pre data-testid="code" className="overflow-x-auto text-[11px] text-zinc-400">{code}</pre>
            <div className="mt-3"><CopyButton text={code} lang={lang} /></div>
          </div>
        </>
      )}
    </div>
  );
}

export function Bio({ lang }: ToolProps) {
  const pt = lang === "pt";
  const [name, setName] = useKept("bio.name", "");
  const [phrase, setPhrase] = useKept("bio.phrase", "");
  const [phone, setPhone] = useKept("bio.phone", "");
  const [instagram, setInstagram] = useKept("bio.instagram", "");
  const [address, setAddress] = useKept("bio.address", "");
  const [others, setOthers] = useKept("bio.others", "");
  const [color, setColor] = useKept("bio.color", "#7c3aed");

  const user = instagram.trim().replace(/^.*instagram\.com\//i, "").replace(/^@/, "").replace(/\/.*$/, "");
  const links: [string, string][] = [
    [whatsappLink(phone, ""), "WhatsApp"],
    [/^[\w.]{1,30}$/.test(user) ? `https://instagram.com/${user}` : "", "Instagram"],
    [address.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}` : "", pt ? "Como chegar" : "Directions"],
    // One per line: "Label | address"
    ...others.split("\n").slice(0, 10).map((line): [string, string] => {
      const [label, target] = line.includes("|") ? line.split("|", 2) : ["", line];
      const url = webUrl(target);
      return [url, label.trim() || (url ? new URL(url).hostname : "")];
    }),
  ];
  const shown = links.filter(([url]) => url);

  const html = () => `<!doctype html>
<html lang="${pt ? "pt-BR" : "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(name)}</title>
<meta name="description" content="${esc(phrase)}">
<style>
body{margin:0;min-height:100vh;display:flex;justify-content:center;background:${color};background-image:linear-gradient(160deg,transparent,rgba(0,0,0,.6));font-family:system-ui,sans-serif;color:#fff;text-align:center}
main{width:100%;max-width:420px;padding:48px 20px}
h1{margin:0 0 8px;font-size:26px}
p{margin:0 0 28px;opacity:.9}
a{display:block;margin:12px 0;padding:15px;border-radius:14px;background:#fff;color:#18181b;text-decoration:none;font-weight:600}
</style>
</head>
<body>
<main>
<h1>${esc(name)}</h1>
<p>${esc(phrase)}</p>
${shown.map(([url, label]) => `<a href="${esc(url)}" rel="noopener">${esc(label)}</a>`).join("\n")}
</main>
</body>
</html>
`;

  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      <div className={`${card} space-y-3`}>
        <Field label={pt ? "Nome" : "Name"}><input className={input} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label={pt ? "Frase curta" : "Short tagline"}><input className={input} value={phrase} maxLength={120} onChange={(e) => setPhrase(e.target.value)} /></Field>
        <Field label={pt ? "WhatsApp com DDD" : "WhatsApp with country code"}><input className={input} inputMode="tel" value={phone} onChange={(e) => setPhone(phoneMask(e.target.value))} /></Field>
        <Field label="Instagram"><input className={input} value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@usuario" /></Field>
        <Field label={pt ? "Endereço" : "Address"}><input className={input} value={address} onChange={(e) => setAddress(e.target.value)} /></Field>
        <Field label={pt ? "Outros links (um por linha)" : "Other links (one per line)"} hint={pt ? "Formato: Cardápio | seusite.com.br/cardapio" : "Format: Menu | yoursite.com/menu"}><textarea className={input} rows={3} value={others} onChange={(e) => setOthers(e.target.value)} /></Field>
        <Field label={pt ? "Cor" : "Color"}><input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="mt-1 h-10 w-full bg-transparent" /></Field>
      </div>
      <div className="text-center">
        <div data-testid="bio-preview" className="rounded-2xl p-6" style={{ background: `linear-gradient(160deg, transparent, rgba(0,0,0,.6)), ${color}` }}>
          <p className="break-words text-xl font-bold">{name || (pt ? "Seu nome" : "Your name")}</p>
          <p className="mb-4 mt-1 break-words text-sm opacity-90">{phrase}</p>
          {shown.map(([url, label], i) => <p key={i} className="my-2 break-words rounded-xl bg-white p-3 text-sm font-semibold text-zinc-900">{label}</p>)}
        </div>
        <div className="mt-3">{name && shown.length > 0 ? <SaveButton blob={() => new Blob([html()], { type: "text/html" })} name="index.html" label={pt ? "Baixar página (index.html)" : "Download page (index.html)"} /> : <p className="text-xs text-zinc-500">{pt ? "Preencha o nome e pelo menos um link." : "Fill in the name and at least one link."}</p>}</div>
      </div>
    </div>
  );
}

const DATA = [
  ["form", "Formulário de contato (nome, e-mail, telefone)", "Contact form (name, email, phone)"],
  ["orders", "Pedidos ou compras (endereço de entrega)", "Orders or purchases (delivery address)"],
  ["accounts", "Cadastro com senha", "User accounts with password"],
  ["newsletter", "Lista de e-mails / novidades", "Newsletter"],
  ["analytics", "Estatísticas de visitas (ex.: Google Analytics)", "Visit statistics (e.g. Google Analytics)"],
  ["ads", "Anúncios com cookies (ex.: AdSense)", "Cookie-based ads (e.g. AdSense)"],
] as const;

function policy(lang: "pt" | "en", name: string, site: string, email: string, on: Set<string>) {
  const pt = lang === "pt";
  const who = name || (pt ? "[NOME DA EMPRESA]" : "[COMPANY NAME]");
  const at = site || (pt ? "[ENDEREÇO DO SITE]" : "[WEBSITE ADDRESS]");
  const mail = email || (pt ? "[E-MAIL DE CONTATO]" : "[CONTACT EMAIL]");
  const date = new Date().toLocaleDateString(pt ? "pt-BR" : "en-US", { dateStyle: "long" });
  const lines = (entries: [string, string, string][]) => entries.filter(([id]) => on.has(id)).map(([, p, e]) => `- ${pt ? p : e}`).join("\n");
  const collected = lines([
    ["form", "Nome, e-mail, telefone e a mensagem enviada pelo formulário, para responder ao seu contato.", "Name, email, phone and message sent through the form, to reply to you."],
    ["orders", "Dados do pedido e endereço de entrega, para processar e entregar a compra.", "Order details and delivery address, to process and deliver your purchase."],
    ["accounts", "Dados de cadastro e senha, para criar e proteger a sua conta.", "Account details and password, to create and protect your account."],
    ["newsletter", "E-mail, para enviar novidades. Você pode cancelar a qualquer momento.", "Email address, to send news. You can unsubscribe at any time."],
    ["analytics", "Dados de navegação (páginas visitadas, aparelho, localização aproximada), para estatísticas.", "Browsing data (pages visited, device, approximate location), for statistics."],
    ["ads", "Cookies e identificadores usados por parceiros de publicidade para exibir e medir anúncios.", "Cookies and identifiers used by advertising partners to show and measure ads."],
  ]) || (pt ? "- Apenas registros técnicos necessários para o site funcionar (como endereço IP, data e hora)." : "- Only technical logs needed to run the site (such as IP address, date and time).");
  const parts = pt
    ? [
        `Política de Privacidade\nÚltima atualização: ${date}`,
        `Esta política explica como ${who}, responsável pelo site ${at}, trata dados pessoais, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).`,
        `1. Dados que coletamos\n${collected}`,
        "2. Compartilhamento\nNão vendemos seus dados. Eles podem ser compartilhados com fornecedores que operam o site (como hospedagem, pagamento e entrega), somente no necessário, ou quando a lei exigir. Alguns fornecedores podem armazenar dados fora do Brasil.",
        on.has("ads") || on.has("analytics") ? "3. Cookies\nUsamos cookies para estatísticas e/ou anúncios. Você pode bloqueá-los no navegador ou recusar quando o site pedir o seu consentimento." : "3. Cookies\nUsamos apenas o necessário para o site funcionar.",
        "4. Por quanto tempo guardamos\nPelo tempo necessário para cumprir as finalidades acima e as obrigações legais.",
        `5. Seus direitos\nVocê pode pedir confirmação, acesso, correção, exclusão, portabilidade e informações sobre o compartilhamento dos seus dados, ou retirar o consentimento, escrevendo para ${mail}. Também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).`,
        `6. Contato\n${who}: ${mail}`,
      ]
    : [
        `Privacy Policy\nLast updated: ${date}`,
        `This policy explains how ${who}, responsible for ${at}, handles personal data.`,
        `1. Data we collect\n${collected}`,
        "2. Sharing\nWe do not sell your data. It may be shared with providers that run the site (such as hosting, payment and delivery), only as needed, or when required by law. Some providers may store data in other countries.",
        on.has("ads") || on.has("analytics") ? "3. Cookies\nWe use cookies for statistics and/or ads. You can block them in your browser or decline when the site asks for consent." : "3. Cookies\nWe only use what is needed for the site to work.",
        "4. Retention\nFor as long as needed for the purposes above and legal obligations.",
        `5. Your rights\nDepending on where you live, you may ask to access, correct or delete your data, or withdraw consent, by writing to ${mail}.`,
        `6. Contact\n${who}: ${mail}`,
      ];
  return parts.join("\n\n");
}

export function Privacy({ lang }: ToolProps) {
  const pt = lang === "pt";
  const [name, setName] = useKept("privacy.name", "");
  const [site, setSite] = useKept("privacy.site", "");
  const [email, setEmail] = useKept("privacy.email", "");
  const [chosen, setChosen] = useKept<string[]>("privacy.data", ["form"]);
  const on = new Set(chosen);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const text = ready ? policy(lang, name.trim(), site.trim(), email.trim(), on) : "";
  const toggle = (id: string) => setChosen((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  return (
    <div className="space-y-4">
      <div className={`${card} space-y-3`}>
        <Field label={pt ? "Nome da empresa ou responsável" : "Company or owner name"}><input className={input} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={pt ? "Endereço do site" : "Website address"}><input className={input} value={site} maxLength={120} onChange={(e) => setSite(e.target.value)} /></Field>
          <Field label={pt ? "E-mail de contato" : "Contact email"}><input type="email" className={input} value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} /></Field>
        </div>
        <fieldset className="space-y-2 text-sm text-zinc-300">
          <legend className="mb-1 font-semibold">{pt ? "O que o site coleta?" : "What does the site collect?"}</legend>
          {DATA.map(([id, p, e]) => <label key={id} className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={on.has(id)} onChange={() => toggle(id)} /> {pt ? p : e}</label>)}
        </fieldset>
      </div>
      <div className={card}>
        <pre data-testid="policy" className="max-h-96 overflow-y-auto whitespace-pre-wrap font-sans text-sm text-zinc-300">{text}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton text={text} lang={lang} />
          <SaveButton blob={() => new Blob([text], { type: "text/plain;charset=utf-8" })} name={pt ? "politica-de-privacidade.txt" : "privacy-policy.txt"} label={pt ? "Baixar .txt" : "Download .txt"} />
        </div>
      </div>
    </div>
  );
}
