import type { SeoData } from "@/types/audit";

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", copy: "©" };

// Accented letters such as &eacute; or &Ccedil; are a base letter plus a combining mark.
const ACCENTS: Record<string, string> = { grave: "\u0300", acute: "\u0301", circ: "\u0302", tilde: "\u0303", uml: "\u0308", cedil: "\u0327" };

const named = (code: string) => {
  const accented = /^([a-zA-Z])(grave|acute|circ|tilde|uml|cedil)$/.exec(code);
  return accented ? (accented[1] + ACCENTS[accented[2]]).normalize("NFC") : ENTITIES[code.toLowerCase()];
};

const decode = (text: string) =>
  text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, code: string) => {
    if (code[0] !== "#") return named(code) ?? all;
    const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return point <= 0x10ffff ? String.fromCodePoint(point) : all;
  });

const clean = (text = "") => decode(text).replace(/\s+/g, " ").trim().slice(0, 600);

function attributes(tag: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of tag.matchAll(/([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return out;
}

export function parseMeta(html: string, base: URL): Omit<SeoData, "url" | "status" | "iframeBlocked" | "blockReason"> {
  const jsonLd = (html.match(/<script\b[^>]*type\s*=\s*["']?application\/ld\+json/gi) ?? []).length;
  // Comments, scripts and styles may contain tag-like text.
  const doc = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, "");
  const metas = (doc.match(/<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi) ?? []).map(attributes);
  const links = (doc.match(/<link\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi) ?? []).map(attributes);
  const meta = (key: string) => clean(metas.find((m) => (m.name ?? m.property ?? "").toLowerCase() === key)?.content);
  const link = (rel: string) => links.find((l) => (l.rel ?? "").toLowerCase().split(/\s+/).includes(rel))?.href;
  /** Only http(s) results reach the browser. */
  const absolute = (value?: string) => {
    if (!value) return "";
    try {
      const url = new URL(decode(value).trim(), base);
      return /^https?:$/.test(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  };
  return {
    title: clean(/<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(doc)?.[1]),
    description: meta("description"),
    ogTitle: meta("og:title"),
    ogDescription: meta("og:description"),
    ogImage: absolute(meta("og:image")),
    ogSiteName: meta("og:site_name"),
    canonical: absolute(link("canonical")),
    favicon: absolute(link("icon") ?? link("apple-touch-icon") ?? "/favicon.ico"),
    robots: meta("robots"),
    viewport: meta("viewport"),
    hasHreflang: links.some((l) => Boolean(l.hreflang)),
    jsonLd,
  };
}
