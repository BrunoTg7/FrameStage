import type { jsPDF as PDF } from "jspdf";
import { createTranslator } from "next-intl";
import en from "../../messages/en.json";
import pt from "../../messages/pt.json";
import type { PageSpeedData, Strategy } from "@/types/audit";
import { decimal, getPageSpeed, getSeo, savings } from "./audits";
import { seoChecks, type Level } from "./seoChecks";

type RGB = [number, number, number];
const NIGHT: RGB = [7, 7, 9];
const INK: RGB = [24, 24, 30];
const MUTED: RGB = [110, 112, 122];
const LINE: RGB = [228, 229, 234];
const SOFT: RGB = [247, 248, 250];
const CYAN: RGB = [6, 182, 212];
const BLUE: RGB = [59, 130, 246];
const PURPLE: RGB = [168, 85, 247];
const LEVEL: Record<Level, RGB> = { ok: [5, 150, 105], warn: [217, 119, 6], bad: [220, 38, 72] };
const W = 210;
const H = 297;
const M = 16;
const CONTENT = W - M * 2;

/** The built-in PDF font covers Latin-1 only. */
const safe = (text: string) =>
  text.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, "-").replace(/…/g, "...").replace(/[›→]/g, ">").replace(/[^\n\x20-\x7e\xa0-\xff]/g, "");

const scoreColor = (score: number | null): RGB => (score === null ? MUTED : LEVEL[score >= 90 ? "ok" : score >= 50 ? "warn" : "bad"]);
const ratingLevel = { good: "ok", "needs-improvement": "warn", poor: "bad" } as const;

async function dataUrl(path: string): Promise<string | null> {
  try {
    const res = await fetch(path, { signal: AbortSignal.timeout(45_000) });
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function text(doc: PDF, value: string, x: number, y: number, o: { size?: number; bold?: boolean; color?: RGB; width?: number; lines?: number; align?: "left" | "center" | "right" } = {}) {
  const { size = 10, bold = false, color = INK, width, lines: max, align = "left" } = o;
  doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size).setTextColor(...color);
  let lines = width ? (doc.splitTextToSize(safe(value), width) as string[]) : [safe(value)];
  if (max && lines.length > max) lines = [...lines.slice(0, max - 1), `${lines[max - 1].replace(/.{3}$/, "")}...`];
  doc.text(lines, x, y, { align, lineHeightFactor: 1.35 });
  return lines.length * size * 0.476;
}

const height = (doc: PDF, value: string, size: number, width: number) => {
  doc.setFont("helvetica", "normal").setFontSize(size);
  return (doc.splitTextToSize(safe(value), width) as string[]).length * size * 0.476;
};

const box = (doc: PDF, x: number, y: number, w: number, h: number, fill: RGB, radius = 3) => {
  doc.setFillColor(...fill).roundedRect(x, y, w, h, radius, radius, "F");
};

/** Brand gradient bar: cyan, blue, purple. */
function gradient(doc: PDF, x: number, y: number, w: number, h: number) {
  const steps = 90;
  for (let i = 0; i < steps; i++) {
    const t = (i / (steps - 1)) * 2;
    const [a, b, k] = t <= 1 ? [CYAN, BLUE, t] : [BLUE, PURPLE, t - 1];
    doc.setFillColor(...(a.map((v, n) => Math.round(v + (b[n] - v) * k)) as RGB)).rect(x + (w / steps) * i, y, w / steps + 0.3, h, "F");
  }
}

/** Score ring, like the ones on screen. */
function ring(doc: PDF, cx: number, cy: number, r: number, score: number | null, dark = false) {
  doc.setLineWidth(r / 5).setDrawColor(...((dark ? [45, 45, 55] : LINE) as RGB)).circle(cx, cy, r, "S");
  if (score !== null && score > 0) {
    const steps = Math.max(2, Math.round(score));
    const points = Array.from({ length: steps + 1 }, (_, i) => {
      const angle = -Math.PI / 2 + (2 * Math.PI * (score / 100) * i) / steps;
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    });
    doc.setDrawColor(...scoreColor(score)).setLineCap("round");
    doc.lines(points.slice(1).map((p, i) => [p[0] - points[i][0], p[1] - points[i][1]]), points[0][0], points[0][1], [1, 1], "S");
    doc.setLineCap("butt");
  }
  text(doc, score === null ? "-" : String(score), cx, cy + r * 0.25, { size: r * 2, bold: true, color: scoreColor(score), align: "center" });
}

export async function downloadReport(url: string, lang: "pt" | "en") {
  const messages = lang === "pt" ? pt : en;
  const t = createTranslator({ locale: lang, messages }) as unknown as (key: string, values?: Record<string, string | number>) => string;
  const [seo, speed, logo, shot, { jsPDF, GState }] = await Promise.all([
    getSeo(url).catch(() => null),
    Promise.all((["mobile", "desktop"] as Strategy[]).map((s) => getPageSpeed(url, s, lang).catch(() => null))),
    dataUrl("/icon-512.png"),
    dataUrl(`/api/screenshot?${new URLSearchParams({ url, device: "iphone", landscape: "0" })}`),
    import("jspdf"),
  ]);
  if (!seo && speed.every((s) => !s)) throw new Error("no data");

  const site = new URL(url);
  const checks = seo ? seoChecks(seo) : [];
  const right = checks.filter((c) => c.level === "ok").length;
  const date = new Date().toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", { dateStyle: "long" });
  const noteOf = (c: (typeof checks)[number]) => (c.id === "viewport" && c.raw ? c.raw : `${t(`seo.${c.key}`, c.values)}${c.raw ? `: ${c.raw}` : ""}`);
  const known = (id: string) => Object.prototype.hasOwnProperty.call(messages.audit, id);
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const brand = (x: number, y: number, size: number, dark: boolean) => {
    if (logo) {
      doc.saveGraphicsState();
      doc.roundedRect(x, y, size, size, size / 4, size / 4, null).clip().discardPath();
      doc.addImage(logo, "PNG", x, y, size, size, "logo");
      doc.restoreGraphicsState();
    }
    const font = size * 1.9;
    const tx = x + size + size * 0.25;
    text(doc, "Frame", tx, y + size * 0.72, { size: font, bold: true, color: dark ? [255, 255, 255] : INK });
    text(doc, "Stage", tx + doc.getTextWidth("Frame"), y + size * 0.72, { size: font, bold: true, color: BLUE });
  };

  /* ---------- cover ---------- */
  box(doc, 0, 0, W, H, NIGHT, 0);
  const glow = (x: number, y: number, color: RGB) => {
    for (let i = 14; i > 0; i--) {
      doc.setGState(new GState({ opacity: 0.018 }));
      doc.setFillColor(...color).circle(x, y, i * 7, "F");
    }
    doc.setGState(new GState({ opacity: 1 }));
  };
  glow(30, 70, CYAN);
  glow(190, 220, PURPLE);
  brand(M, 18, 13, true);
  gradient(doc, M, 44, 40, 1.6);
  text(doc, t("report.title"), M, 64, { size: 34, bold: true, color: [255, 255, 255], width: 105 });
  text(doc, site.hostname, M, 96, { size: 17, bold: true, color: CYAN, width: 95, lines: 2 });
  text(doc, url, M, 113, { size: 9, color: [161, 161, 170], width: 92, lines: 3 });
  text(doc, date, M, 130, { size: 10, color: [212, 212, 216] });
  text(doc, t("report.intro"), M, 142, { size: 10.5, color: [180, 180, 190], width: 85 });

  // phone with the real page, when the server could photograph it
  const px = 123;
  box(doc, px, 40, 70, 149, [63, 63, 70], 10);
  box(doc, px + 1.2, 41.2, 67.6, 146.6, [9, 9, 11], 9);
  if (shot) {
    doc.saveGraphicsState();
    doc.roundedRect(px + 3, 43, 64, 139, 7, 7, null).clip().discardPath();
    doc.addImage(shot, "JPEG", px + 3, 43, 64, 138.7, "shot");
    doc.restoreGraphicsState();
  } else {
    text(doc, site.hostname, px + 35, 115, { size: 10, color: [140, 140, 150], align: "center", width: 56 });
  }
  box(doc, px + 24, 45, 22, 5.5, [0, 0, 0], 2.7);

  const tiles: [string, number | null, string?][] = [
    ["SEO", checks.length ? Math.round((right / checks.length) * 100) : null, checks.length ? `${right}/${checks.length}` : undefined],
    [t("perf.mobile"), speed[0]?.scores.performance ?? null],
    [t("perf.desktop"), speed[1]?.scores.performance ?? null],
  ];
  tiles.forEach(([label, score, sub], i) => {
    const x = M + i * 61;
    box(doc, x, 212, 56, 54, [20, 20, 26], 5);
    ring(doc, x + 28, 235, 14, score, true);
    text(doc, label, x + 28, 258, { size: 11, bold: true, color: [255, 255, 255], align: "center" });
    text(doc, sub ? `${sub} ${t("report.itemsRight")}` : t("perf.performance"), x + 28, 263, { size: 8, color: [161, 161, 170], align: "center" });
  });
  gradient(doc, 0, H - 4, W, 4);

  /* ---------- inner pages ---------- */
  let y = 0;
  const page = () => {
    doc.addPage();
    gradient(doc, 0, 0, W, 2.5);
    brand(M, 8, 7, false);
    text(doc, site.hostname, W - M, 13, { size: 9, color: MUTED, align: "right" });
    doc.setDrawColor(...LINE).setLineWidth(0.3).line(M, 19, W - M, 19);
    y = 30;
  };
  const room = (needed: number) => { if (y + needed > H - 18) page(); };
  const section = (title: string, subtitle?: string) => {
    room(34);
    gradient(doc, M, y - 5, 12, 1.4);
    y += 3;
    text(doc, title, M, y, { size: 17, bold: true });
    y += 6;
    if (subtitle) y += text(doc, subtitle, M, y, { size: 9.5, color: MUTED, width: CONTENT }) + 2;
    y += 3;
  };

  page();
  section(t("report.summary"), t("report.summaryText"));
  speed.forEach((data, i) => {
    room(38);
    box(doc, M, y, CONTENT, 35, SOFT, 4);
    text(doc, t(i === 0 ? "perf.mobile" : "perf.desktop"), M + 5, y + 6, { size: 10, bold: true });
    if (!data) text(doc, t("report.noSpeed"), M + 5, y + 20, { size: 9, color: MUTED, width: CONTENT - 10 });
    else (["performance", "accessibility", "bestPractices", "seo"] as const).forEach((k, n) => {
      const cx = M + 28 + n * 40.5;
      ring(doc, cx, y + 17, 7.8, data.scores[k]);
      text(doc, t(`perf.${k}`), cx, y + 31.5, { size: 8.5, color: MUTED, align: "center" });
    });
    y += 38;
  });
  y += 7;

  // What to do first: missing items, then slow metrics and improvements, then adjustments.
  const todo: { level: Level; title: string; detail: string }[] = [
    ...checks.filter((c) => c.level === "bad").map((c) => ({ level: c.level, title: t(`seo.check.${c.id}`), detail: t(`seo.help.${c.id}.fix`) })),
    ...(speed[0]?.opportunities ?? []).map((o) => ({ level: "warn" as Level, title: known(o.id) ? t(`audit.${o.id}.title`) : o.title, detail: known(o.id) ? t(`audit.${o.id}.text`) : o.description })),
    ...checks.filter((c) => c.level === "warn" && c.id !== "iframe").map((c) => ({ level: c.level, title: t(`seo.check.${c.id}`), detail: t(`seo.help.${c.id}.fix`) })),
  ];
  section(t("report.plan"), t("report.planText"));
  if (!todo.length) y += text(doc, t("report.nothing"), M, y, { width: CONTENT }) + 4;
  todo.slice(0, 12).forEach((item, n) => {
    const h = height(doc, item.detail, 9, CONTENT - 24) + 10;
    room(h + 2);
    box(doc, M, y, CONTENT, h, SOFT, 3);
    box(doc, M, y, 2, h, LEVEL[item.level], 1);
    doc.setDrawColor(...MUTED).setLineWidth(0.4).roundedRect(M + 6, y + 4, 5, 5, 1, 1, "S");
    text(doc, `${n + 1}. ${item.title}`, M + 15, y + 7, { size: 10.5, bold: true });
    text(doc, item.detail, M + 15, y + 12.5, { size: 9, color: MUTED, width: CONTENT - 24 });
    y += h + 2;
  });

  if (seo) {
    page();
    section(t("seo.title"), t("seo.about"));
    // how it looks on Google
    const description = seo.description || t("seo.noDescription");
    const cardH = 27 + Math.min(2, Math.ceil(height(doc, description, 9.5, CONTENT - 12) / 4.5)) * 4.6;
    doc.setDrawColor(...LINE).setLineWidth(0.4).roundedRect(M, y, CONTENT, cardH, 4, 4, "S");
    text(doc, t("seo.google").toUpperCase(), M + 6, y + 6, { size: 7.5, bold: true, color: MUTED });
    text(doc, seo.url, M + 6, y + 12, { size: 8.5, color: MUTED, width: CONTENT - 12, lines: 1 });
    text(doc, seo.title || t("seo.noTitle"), M + 6, y + 19, { size: 14, color: [26, 13, 171], width: CONTENT - 12, lines: 1 });
    text(doc, description, M + 6, y + 25.5, { size: 9.5, color: [77, 81, 86], width: CONTENT - 12, lines: 2 });
    y += cardH + 7;
    text(doc, t("seo.summary", { ok: right, total: checks.length }), M, y, { size: 12, bold: true });
    y += 6;
    for (const c of checks) {
      const what = t(`seo.help.${c.id}.what`);
      const fix = c.level === "ok" ? "" : `${t("seo.fixLabel")} ${t(`seo.help.${c.id}.fix`)}`;
      const h = 9.8 + height(doc, what, 9, CONTENT - 12) + (fix ? height(doc, fix, 9, CONTENT - 12) + 1.5 : 0);
      room(h + 2);
      doc.setDrawColor(...LINE).setLineWidth(0.3).roundedRect(M, y, CONTENT, h, 3, 3, "S");
      const label = t(`report.level.${c.level}`);
      doc.setFont("helvetica", "bold").setFontSize(7.5);
      const pill = doc.getTextWidth(label) + 6;
      box(doc, M + 4, y + 3, pill, 5.5, LEVEL[c.level], 2.7);
      text(doc, label, M + 4 + pill / 2, y + 6.9, { size: 7.5, bold: true, color: [255, 255, 255], align: "center" });
      text(doc, t(`seo.check.${c.id}`), M + pill + 8, y + 7.2, { size: 10.5, bold: true });
      text(doc, noteOf(c), W - M - 4, y + 7.2, { size: 8.5, color: MUTED, align: "right", width: 75, lines: 1 });
      let line = y + 13;
      line += text(doc, what, M + 6, line, { size: 9, color: MUTED, width: CONTENT - 12 });
      if (fix) text(doc, fix, M + 6, line + 1.2, { size: 9, color: INK, width: CONTENT - 12 });
      y += h + 2;
    }
  }

  page();
  section(t("perf.title"), `${t("perf.about")} ${t("perf.scale")}`);
  const [mobile, desktop] = speed as (PageSpeedData | null)[];
  const ids = [...new Set([...(mobile?.vitals ?? []), ...(desktop?.vitals ?? [])].map((v) => v.id))];
  if (ids.length) {
    text(doc, t("perf.mobile").toUpperCase(), 128, y, { size: 8, bold: true, color: MUTED, align: "center" });
    text(doc, t("perf.desktop").toUpperCase(), 170, y, { size: 8, bold: true, color: MUTED, align: "center" });
    y += 3;
    for (const id of ids) {
      room(17);
      box(doc, M, y, CONTENT, 14.5, SOFT, 3);
      text(doc, id, M + 5, y + 6, { size: 11, bold: true });
      text(doc, t(`perf.vital.${id}`), M + 5, y + 11, { size: 8, color: MUTED, width: 85, lines: 1 });
      [mobile, desktop].forEach((data, i) => {
        const v = data?.vitals.find((x) => x.id === id);
        const cx = 128 + i * 42;
        text(doc, v ? decimal(v.display, lang) : "-", cx, y + 6.5, { size: 12, bold: true, color: v ? LEVEL[ratingLevel[v.rating]] : MUTED, align: "center" });
        if (v) text(doc, t(`perf.${v.rating}`), cx, y + 11.5, { size: 7.5, color: LEVEL[ratingLevel[v.rating]], align: "center" });
      });
      y += 17;
    }
  } else y += text(doc, t("report.noSpeed"), M, y, { color: MUTED, width: CONTENT }) + 4;

  // One list for both devices, each item saying where it was found.
  const found = new Map<string, { o: PageSpeedData["opportunities"][number]; where: string[] }>();
  speed.forEach((data, i) => data?.opportunities.forEach((o) => {
    const item = found.get(o.id) ?? { o, where: [] };
    item.where.push(t(i === 0 ? "perf.mobile" : "perf.desktop"));
    found.set(o.id, item);
  }));
  if (found.size) {
    y += 8;
    section(t("perf.opportunities"));
    [...found.values()].forEach(({ o, where }, n) => {
      const title = known(o.id) ? t(`audit.${o.id}.title`) : o.title;
      const detail = known(o.id) ? t(`audit.${o.id}.text`) : o.description;
      const extra = [where.join(" + "), known(o.id) ? `${t("report.technical")}: ${o.title}` : "", savings(o.displayValue, lang)].filter(Boolean).join("  |  ");
      const h = 16 + height(doc, detail, 9, CONTENT - 22);
      room(h + 2);
      box(doc, M, y, CONTENT, h, SOFT, 3);
      doc.setFillColor(...BLUE).circle(M + 8, y + 7, 3.4, "F");
      text(doc, String(n + 1), M + 8, y + 8.2, { size: 8.5, bold: true, color: [255, 255, 255], align: "center" });
      text(doc, title, M + 15, y + 8.2, { size: 10.5, bold: true, width: CONTENT - 20, lines: 1 });
      const used = text(doc, detail, M + 15, y + 13.5, { size: 9, color: MUTED, width: CONTENT - 22 });
      text(doc, extra, M + 15, y + 14 + used, { size: 7.5, color: MUTED, width: CONTENT - 22, lines: 1 });
      y += h + 2;
    });
  }

  const pages = doc.getNumberOfPages();
  for (let n = 2; n <= pages; n++) {
    doc.setPage(n);
    doc.setDrawColor(...LINE).setLineWidth(0.3).line(M, H - 13, W - M, H - 13);
    text(doc, t("report.footer"), M, H - 8, { size: 7.5, color: MUTED, width: CONTENT - 20, lines: 1 });
    text(doc, `${n} / ${pages}`, W - M, H - 8, { size: 8, color: MUTED, align: "right" });
  }
  doc.setProperties({ title: `${t("report.title")} - ${site.hostname}`, author: "FrameStage" });
  doc.save(`framestage-${lang === "pt" ? "relatorio" : "report"}-${site.hostname.replace(/[^a-z0-9-]+/gi, "-")}.pdf`);
}
