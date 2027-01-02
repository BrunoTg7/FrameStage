import { connect } from "node:tls";
import { isIP } from "node:net";
import { resolvePublic } from "@/lib/guard";
import { fetchPage, once, publicUrl, type Page } from "@/lib/safefetch";

export interface Item { id: string; level: "ok" | "warn" | "bad"; value?: string }
export interface LinkResult { url: string; status: number; ok: boolean; unsure: boolean }
export type CheckResult =
  | { kind: "security"; url: string; items: Item[] }
  | { kind: "links"; url: string; total: number; checked: number; links: LinkResult[] }
  | { kind: "sitemap"; url: string; items: Item[]; sample: string[] }
  | { kind: "domain"; domain: string; expires: string | null; created: string | null; days: number | null; registrar: string };

interface Certificate { valid: boolean; expires: string; days: number; issuer: string }

const DAY = 86_400_000;

async function certificate(host: string): Promise<Certificate | null> {
  const address = await resolvePublic(host, 443);
  return new Promise((resolve) => {
    const socket = connect({ host: address, port: 443, servername: isIP(host) ? undefined : host, rejectUnauthorized: false, timeout: 6000 }, () => {
      const cert = socket.getPeerCertificate();
      const expires = new Date(cert.valid_to);
      resolve(Number.isNaN(expires.getTime()) ? null : {
        valid: socket.authorized,
        expires: expires.toISOString(),
        days: Math.floor((expires.getTime() - Date.now()) / DAY),
        issuer: String(cert.issuer?.O ?? cert.issuer?.CN ?? ""),
      });
      socket.destroy();
    });
    socket.on("error", () => resolve(null));
    socket.on("timeout", () => { socket.destroy(); resolve(null); });
  });
}

export async function security(url: URL): Promise<CheckResult> {
  let page: Page;
  try {
    page = await fetchPage(url, 8000);
  } catch (error) {
    // An expired or untrusted certificate stops the visit: that is the finding to report.
    const cert = url.protocol === "https:" ? await certificate(url.hostname).catch(() => null) : null;
    if (!cert || cert.valid) throw error;
    return {
      kind: "security",
      url: url.href,
      items: [
        { id: "certificate", level: "bad", value: cert.issuer },
        { id: "certificateEnd", level: cert.days < 0 ? "bad" : "warn", value: `${cert.days}` },
      ],
    };
  }
  const host = page.url.hostname;
  const https = page.url.protocol === "https:";
  const header = (name: string) => String(page.headers[name] ?? "").slice(0, 200);
  const items: Item[] = [{ id: "https", level: https ? "ok" : "bad" }];

  const cert = await certificate(host).catch(() => null);
  if (cert) {
    items.push({ id: "certificate", level: cert.valid ? "ok" : "bad", value: cert.issuer });
    items.push({ id: "certificateEnd", level: cert.days < 0 ? "bad" : cert.days < 15 ? "warn" : "ok", value: `${cert.days}` });
  } else items.push({ id: "certificate", level: "bad" });

  try {
    const plain = await once(new URL(`http://${page.url.host}/`), AbortSignal.timeout(6000), { statusOnly: true });
    const to = String(plain.headers.location ?? "");
    items.push({ id: "redirect", level: plain.status >= 300 && plain.status < 400 && to.startsWith("https:") ? "ok" : "warn" });
  } catch { /* port 80 closed: nothing to redirect */ }

  const csp = header("content-security-policy");
  const add = (id: string, value: string, present: boolean) => items.push({ id, level: present ? "ok" : "warn", value: present ? value : undefined });
  add("hsts", header("strict-transport-security"), Boolean(header("strict-transport-security")));
  add("csp", csp, Boolean(csp));
  add("nosniff", header("x-content-type-options"), /nosniff/i.test(header("x-content-type-options")));
  add("frame", header("x-frame-options") || "frame-ancestors", Boolean(header("x-frame-options")) || /frame-ancestors/i.test(csp));
  add("referrer", header("referrer-policy"), Boolean(header("referrer-policy")));
  return { kind: "security", url: page.url.href, items };
}

const MAX_LINKS = 40;

export async function links(url: URL): Promise<CheckResult> {
  const page = await fetchPage(url, 8000);
  const found = new Set<string>();
  const html = page.body.replace(/<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>/gi, "");
  for (const m of html.matchAll(/<a\b[^>]*?\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const raw = (m[1] ?? m[2] ?? m[3] ?? "").replace(/&amp;/g, "&").trim();
    if (!raw || raw.startsWith("#")) continue;
    try {
      const link = new URL(raw, page.url);
      link.hash = "";
      if (/^https?:$/.test(link.protocol)) found.add(link.href);
    } catch { /* malformed link */ }
  }
  const queue = [...found].slice(0, MAX_LINKS);
  const results: LinkResult[] = [];
  const deadline = Date.now() + 40_000;
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let href = queue.shift(); href && Date.now() < deadline; href = queue.shift()) {
      let status = 0;
      try {
        status = (await fetchPage(await publicUrl(href), 6000, { statusOnly: true })).status;
      } catch { /* no answer */ }
      const ok = status >= 200 && status < 400;
      // Many sites (social networks above all) refuse automatic visits: that is not a broken link.
      results.push({ url: href, status, ok, unsure: !ok && [0, 401, 403, 405, 429, 999].includes(status) });
    }
  }));
  results.sort((a, b) => Number(a.ok) - Number(b.ok) || Number(a.unsure) - Number(b.unsure));
  return { kind: "links", url: page.url.href, total: found.size, checked: results.length, links: results };
}

async function read(url: string) {
  try {
    const page = await fetchPage(await publicUrl(url), 7000, { accept: "text/plain,application/xml,text/xml,*/*" });
    return page.status === 200 ? page.body : null;
  } catch {
    return null;
  }
}

export async function sitemap(url: URL): Promise<CheckResult> {
  const origin = url.origin;
  const robots = await read(`${origin}/robots.txt`);
  const isRobots = robots !== null && !/^\s*</.test(robots);
  const declared = isRobots ? [...robots.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]) : [];
  // "Disallow: /" under "User-agent: *" hides the whole site.
  const group = isRobots ? (/user-agent:\s*\*([\s\S]*?)(?=\n\s*user-agent:|$)/i.exec(robots)?.[1] ?? "") : "";
  const closed = /^\s*disallow:\s*\/\s*$/im.test(group) && !/^\s*allow:\s*\/\s*$/im.test(group);
  const address = declared[0] ?? `${origin}/sitemap.xml`;
  const xml = await read(address);
  const locations = xml && /<(urlset|sitemapindex)\b/i.test(xml) ? [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, "&")) : null;
  const items: Item[] = [
    { id: "robots", level: isRobots ? "ok" : "warn" },
    { id: "open", level: closed ? "bad" : "ok" },
    { id: "declared", level: declared.length ? "ok" : "warn", value: declared[0] },
    { id: "sitemap", level: locations ? "ok" : "bad", value: locations ? address : undefined },
  ];
  if (locations) items.push({ id: "count", level: locations.length ? "ok" : "warn", value: String(locations.length) });
  return { kind: "sitemap", url: origin, items, sample: (locations ?? []).slice(0, 10) };
}

/** "shop.example.com.br" → "example.com.br". */
export function registrable(host: string) {
  const parts = host.toLowerCase().replace(/\.$/, "").split(".");
  const two = parts.length > 2 && parts.at(-1)!.length === 2 && /^(com|net|org|gov|edu|co|art|blog|dev|app|eco|inf|med|adv)$/.test(parts.at(-2)!);
  return parts.slice(two ? -3 : -2).join(".");
}

export async function domain(url: URL): Promise<CheckResult> {
  const name = registrable(url.hostname);
  const server = name.endsWith(".br") ? "https://rdap.registro.br/domain/" : "https://rdap.org/domain/";
  const page = await fetchPage(new URL(server + name), 9000, { accept: "application/rdap+json, application/json" });
  if (page.status === 404) throw new Error("unknown domain");
  if (page.status !== 200) throw new Error("registry unavailable");
  const data = JSON.parse(page.body) as {
    events?: { eventAction: string; eventDate: string }[];
    entities?: { roles?: string[]; vcardArray?: [string, [string, unknown, string, string][]] }[];
  };
  const event = (action: string) => data.events?.find((e) => e.eventAction === action)?.eventDate ?? null;
  const expires = event("expiration");
  const registrar = data.entities?.find((e) => e.roles?.includes("registrar"))?.vcardArray?.[1].find((f) => f[0] === "fn")?.[3] ?? "";
  return { kind: "domain", domain: name, expires, created: event("registration"), days: expires ? Math.floor((Date.parse(expires) - Date.now()) / DAY) : null, registrar: String(registrar).slice(0, 120) };
}
