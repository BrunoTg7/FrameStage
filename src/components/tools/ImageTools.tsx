"use client";
import { zipSync } from "fflate";
import { useEffect, useState } from "react";
import { useKept, useKeptFiles } from "@/lib/keep";
import { number } from "@/lib/tools/format";
import { useDownloadGate } from "./gate";
import { card, CopyButton, Field, input, primary, save, SaveButton, type ToolProps } from "./ui";

const MAX_SIDE = 8000;

async function bitmap(file: File) {
  return createImageBitmap(file, { imageOrientation: "from-image" });
}

/** Draws the picture on a canvas of the given size and encodes it. */
function render(img: ImageBitmap, width: number, height: number, type: string, quality: number, fit: "fill" | "fit" = "fit"): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  if (type === "image/jpeg") {
    ctx.fillStyle = "#fff"; // JPG has no transparency
    ctx.fillRect(0, 0, width, height);
  }
  const scale = (fit === "fill" ? Math.max : Math.min)(width / img.width, height / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), type, quality));
}

const size = (bytes: number, lang: ToolProps["lang"]) => (bytes < 1_048_576 ? `${number(Math.max(1, Math.round(bytes / 1024)), lang)} KB` : `${number(bytes / 1_048_576, lang, 1)} MB`);
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const rename = (name: string, type: string) => `${name.replace(/\.[^.]+$/, "")}.${EXT[type] ?? "png"}`;

function Picker({ lang, multiple, onPick }: { lang: ToolProps["lang"]; multiple?: boolean; onPick: (files: File[]) => void }) {
  const pt = lang === "pt";
  return (
    <label
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); onPick([...e.dataTransfer.files].filter((f) => f.type.startsWith("image/")).slice(0, multiple ? 20 : 1)); }}
      className="block cursor-pointer rounded-xl border border-dashed border-white/20 p-8 text-center text-sm text-zinc-400 hover:border-cyan-400/60"
    >
      {multiple ? (pt ? "Toque para escolher imagens (ou arraste aqui)" : "Tap to choose images (or drop them here)") : pt ? "Toque para escolher uma imagem (ou arraste aqui)" : "Tap to choose an image (or drop it here)"}
      <input type="file" accept="image/*" multiple={multiple} className="sr-only" onChange={(e) => { onPick([...(e.target.files ?? [])].slice(0, 20)); e.target.value = ""; }} />
    </label>
  );
}

const Failed = ({ lang, show }: { lang: ToolProps["lang"]; show: boolean }) =>
  show ? <p role="alert" className="text-sm text-rose-400">{lang === "pt" ? "Não foi possível abrir ou converter uma das imagens." : "One of the images could not be opened or converted."}</p> : null;

interface Output { name: string; before: number; blob: Blob; kept: boolean }

export function Compress({ lang }: ToolProps) {
  const pt = lang === "pt";
  const [files, setFiles] = useKeptFiles("compress.files");
  const [quality, setQuality] = useKept("compress.quality", 75);
  const [width, setWidth] = useKept("compress.width", 1920);
  const [format, setFormat] = useKept("compress.format", "image/webp");
  const [out, setOut] = useState<Output[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const done: Output[] = [];
      let bad = false;
      for (const file of files) {
        try {
          const img = await bitmap(file);
          const scale = Math.min(1, (width || MAX_SIDE) / img.width, MAX_SIDE / img.height);
          const blob = await render(img, Math.max(1, Math.round(img.width * scale)), Math.max(1, Math.round(img.height * scale)), format, quality / 100);
          img.close();
          // Never hand back something heavier than the original.
          const kept = blob.size >= file.size;
          done.push({ name: kept ? file.name : rename(file.name, blob.type), before: file.size, blob: kept ? file : blob, kept });
        } catch { bad = true; }
      }
      if (current) { setOut(done); setFailed(bad); }
    }, 250);
    return () => { current = false; clearTimeout(timer); };
  }, [files, quality, width, format]);

  return (
    <div className="space-y-4">
      <Picker lang={lang} multiple onPick={setFiles} />
      <div className={`${card} grid gap-3 sm:grid-cols-3`}>
        <Field label={`${pt ? "Qualidade" : "Quality"}: ${quality}%`}><input type="range" min={30} max={95} value={quality} onChange={(e) => setQuality(+e.target.value)} className="mt-3 w-full" /></Field>
        <Field label={pt ? "Largura máxima (px)" : "Maximum width (px)"}><input type="number" min={1} max={MAX_SIDE} className={input} value={width || ""} onChange={(e) => setWidth(+e.target.value)} /></Field>
        <Field label={pt ? "Formato" : "Format"}>
          <select className={input} value={format} onChange={(e) => setFormat(e.target.value)}><option value="image/webp">WebP ({pt ? "mais leve" : "lighter"})</option><option value="image/jpeg">JPG</option></select>
        </Field>
      </div>
      <Failed lang={lang} show={failed} />
      {out.map((o, i) => (
        <div key={i} className={`${card} flex flex-wrap items-center justify-between gap-2`}>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{o.name}</p>
            <p className="text-xs text-zinc-400">
              {size(o.before, lang)} → {size(o.blob.size, lang)} <span className={o.kept ? "text-amber-300" : "text-emerald-400"}>{o.kept ? (pt ? "já estava leve: mantida a original" : "already light: original kept") : `-${Math.round((1 - o.blob.size / o.before) * 100)}%`}</span>
            </p>
          </div>
          <SaveButton blob={() => o.blob} name={o.name} label={pt ? "Baixar" : "Download"} />
        </div>
      ))}
    </div>
  );
}

const SIZES: [string, number, number, string, string][] = [
  ["original", 0, 0, "Tamanho original", "Original size"],
  ["post", 1080, 1080, "Post quadrado 1080×1080", "Square post 1080×1080"],
  ["portrait", 1080, 1350, "Post vertical 1080×1350", "Portrait post 1080×1350"],
  ["story", 1080, 1920, "Story / Status 1080×1920", "Story 1080×1920"],
  ["link", 1200, 630, "Capa de link 1200×630", "Link cover 1200×630"],
  ["hd", 1920, 1080, "Tela cheia 1920×1080", "Full HD 1920×1080"],
];

export function Convert({ lang }: ToolProps) {
  const pt = lang === "pt";
  const [chosen, setChosen] = useKeptFiles("convert.file");
  const file = chosen[0] ?? null;
  const [format, setFormat] = useKept("convert.format", "image/png");
  const [preset, setPreset] = useKept("convert.preset", "original");
  const [fit, setFit] = useKept<"fill" | "fit">("convert.fit", "fill");
  const [out, setOut] = useState<{ blob: Blob; url: string; label: string; name: string } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!file) return;
    let current = true;
    (async () => {
      try {
        const img = await bitmap(file);
        const [, w, h] = SIZES.find((s) => s[0] === preset)!;
        const scale = Math.min(1, MAX_SIDE / img.width, MAX_SIDE / img.height);
        const width = w || Math.round(img.width * scale);
        const height = h || Math.round(img.height * scale);
        const blob = await render(img, width, height, format, 0.92, fit);
        img.close();
        if (current) { setOut({ blob, url: URL.createObjectURL(blob), label: `${width}×${height} · ${size(blob.size, lang)} · ${EXT[blob.type]?.toUpperCase()}`, name: rename(file.name, blob.type) }); setFailed(false); }
      } catch { if (current) { setOut(null); setFailed(true); } }
    })();
    return () => { current = false; };
  }, [file, format, preset, fit, lang]);

  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);

  return (
    <div className="space-y-4">
      <Picker lang={lang} onPick={(f) => setChosen(f.slice(0, 1))} />
      <div className={`${card} grid gap-3 sm:grid-cols-3`}>
        <Field label={pt ? "Formato" : "Format"}><select className={input} value={format} onChange={(e) => setFormat(e.target.value)}><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></Field>
        <Field label={pt ? "Tamanho" : "Size"}><select className={input} value={preset} onChange={(e) => setPreset(e.target.value)}>{SIZES.map(([id, , , p, e]) => <option key={id} value={id}>{pt ? p : e}</option>)}</select></Field>
        <Field label={pt ? "Ajuste" : "Fit"}><select className={input} value={fit} disabled={preset === "original"} onChange={(e) => setFit(e.target.value as "fill" | "fit")}><option value="fill">{pt ? "Preencher (corta)" : "Fill (crops)"}</option><option value="fit">{pt ? "Caber inteira" : "Fit whole"}</option></select></Field>
      </div>
      <Failed lang={lang} show={failed} />
      {out && (
        <div className={`${card} text-center`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={out.url} alt="" className="mx-auto max-h-80 max-w-full rounded-lg" />
          <p className="my-3 text-xs text-zinc-400">{out.label}</p>
          <SaveButton blob={() => out.blob} name={out.name} label={pt ? "Baixar" : "Download"} />
        </div>
      )}
    </div>
  );
}

const ICONS: [string, number][] = [["favicon-16x16.png", 16], ["favicon-32x32.png", 32], ["favicon-48x48.png", 48], ["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]];

const SNIPPET = `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;

/** An .ico file holding one PNG image. */
function ico(png: Uint8Array, side: number) {
  const head = new Uint8Array(22);
  const view = new DataView(head.buffer);
  view.setUint16(2, 1, true);
  view.setUint16(4, 1, true);
  head[6] = head[7] = side;
  view.setUint16(10, 1, true);
  view.setUint16(12, 32, true);
  view.setUint32(14, png.length, true);
  view.setUint32(18, 22, true);
  const out = new Uint8Array(22 + png.length);
  out.set(head);
  out.set(png, 22);
  return out;
}

export function Icons({ lang }: ToolProps) {
  const pt = lang === "pt";
  const [chosen, setChosen] = useKeptFiles("icons.file");
  const file = chosen[0] ?? null;
  const gate = useDownloadGate();
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!file) return setPreview("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const pick = (files: File[]) => {
    setChosen(files.slice(0, 1));
    setFailed(false);
  };

  const build = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const img = await bitmap(file);
      const files: Record<string, Uint8Array> = {};
      for (const [name, side] of ICONS) files[name] = new Uint8Array(await (await render(img, side, side, "image/png", 1)).arrayBuffer());
      files["favicon.ico"] = ico(files["favicon-48x48.png"], 48);
      const text = new TextEncoder();
      files["site.webmanifest"] = text.encode(JSON.stringify({ name: "", icons: [192, 512].map((s) => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })) }, null, 2));
      files["LEIAME.txt"] = text.encode(`${pt ? "Coloque os arquivos na raiz do site e cole isto dentro de <head>:" : "Put the files in the site root and paste this inside <head>:"}\n\n${SNIPPET}\n`);
      img.close();
      save(new Blob([zipSync(files) as BlobPart], { type: "application/zip" }), "icones.zip");
    } catch { setFailed(true); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <Picker lang={lang} onPick={pick} />
      {preview && (
        <div className={`${card} text-center`}>
          <div className="flex items-end justify-center gap-5">
            {[32, 64, 128].map((s) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={s} src={preview} alt="" width={s} height={s} className="rounded-md object-contain" style={{ width: s, height: s }} />
            ))}
          </div>
          <button onClick={() => gate(build)} disabled={busy} className={`${primary} mt-4`}>{busy ? "..." : pt ? "Baixar ícones (.zip)" : "Download icons (.zip)"}</button>
        </div>
      )}
      <Failed lang={lang} show={failed} />
      <div className={card}>
        <pre className="overflow-x-auto text-[11px] text-zinc-400">{SNIPPET}</pre>
        <div className="mt-3"><CopyButton text={SNIPPET} lang={lang} /></div>
      </div>
    </div>
  );
}

const hex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;

/** Most frequent colors, skipping transparent pixels and near duplicates. */
function palette(img: ImageBitmap): string[] {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 120;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, 120, 120);
  const data = ctx.getImageData(0, 0, 120, 120).data;
  const buckets = new Map<number, [number, number, number, number]>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const b = buckets.get(key) ?? [0, 0, 0, 0];
    b[0] += data[i]; b[1] += data[i + 1]; b[2] += data[i + 2]; b[3]++;
    buckets.set(key, b);
  }
  const chosen: number[][] = [];
  for (const [r, g, b, n] of [...buckets.values()].sort((a, c) => c[3] - a[3])) {
    const color = [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
    if (chosen.every((c) => Math.hypot(c[0] - color[0], c[1] - color[1], c[2] - color[2]) > 60)) chosen.push(color);
    if (chosen.length === 6) break;
  }
  return chosen.map(([r, g, b]) => hex(r, g, b));
}

function luminance(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

export function Palette({ lang }: ToolProps) {
  const pt = lang === "pt";
  const [colors, setColors] = useKept<string[]>("palette.colors", []);
  const [text, setText] = useKept("palette.text", "#ffffff");
  const [background, setBackground] = useKept("palette.background", "#1d4ed8");
  const [failed, setFailed] = useState(false);
  const ratio = contrast(text, background);

  const pick = async (files: File[]) => {
    try {
      const img = await bitmap(files[0]);
      setColors(palette(img));
      img.close();
      setFailed(false);
    } catch { setFailed(true); }
  };

  return (
    <div className="space-y-4">
      <Picker lang={lang} onPick={pick} />
      <Failed lang={lang} show={failed} />
      {colors.length > 0 && (
        <div className={`${card} grid grid-cols-2 gap-2 sm:grid-cols-3`}>
          {colors.map((c) => (
            <div key={c} data-testid="color" className="overflow-hidden rounded-lg border border-white/10">
              <div className="h-16" style={{ background: c }} />
              <div className="flex items-center justify-between gap-1 p-2 text-xs"><span className="font-mono uppercase">{c}</span>
                <span className="flex gap-1">
                  <button className="rounded border border-white/15 px-1.5 py-0.5" onClick={() => setText(c)}>{pt ? "Texto" : "Text"}</button>
                  <button className="rounded border border-white/15 px-1.5 py-0.5" onClick={() => setBackground(c)}>{pt ? "Fundo" : "Back"}</button>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className={card}>
        <div className="grid grid-cols-2 gap-3">
          <Field label={pt ? "Cor do texto" : "Text color"}><input type="color" value={text} onChange={(e) => setText(e.target.value)} className="mt-1 h-10 w-full bg-transparent" /></Field>
          <Field label={pt ? "Cor do fundo" : "Background color"}><input type="color" value={background} onChange={(e) => setBackground(e.target.value)} className="mt-1 h-10 w-full bg-transparent" /></Field>
        </div>
        <div className="mt-3 rounded-lg p-4" style={{ background, color: text }}>
          <p className="text-2xl font-bold">{pt ? "Título grande" : "Large heading"}</p>
          <p className="text-sm">{pt ? "Este é um texto comum, do tamanho usado na maioria dos sites." : "This is body text at the size most sites use."}</p>
        </div>
        <p data-testid="ratio" className="mt-3 text-sm">
          {pt ? "Contraste" : "Contrast"}: <strong>{number(ratio, lang, 2)}:1</strong>
          <span className={`ml-2 ${ratio >= 4.5 ? "text-emerald-400" : ratio >= 3 ? "text-amber-300" : "text-rose-400"}`}>
            {ratio >= 4.5 ? (pt ? "Bom para qualquer texto" : "Good for any text") : ratio >= 3 ? (pt ? "Só para títulos grandes" : "Large headings only") : pt ? "Difícil de ler" : "Hard to read"}
          </span>
        </p>
      </div>
    </div>
  );
}
