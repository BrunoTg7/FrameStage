import { request as http, type IncomingHttpHeaders } from "node:http";
import { request as https } from "node:https";
import { isIP } from "node:net";
import type { Readable } from "node:stream";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";
import { resolvePublic } from "./guard";

const MAX_BYTES = 1_500_000;
export const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36";

/** Validates a user URL: http(s), no credentials, public address only. Throws otherwise. */
export async function publicUrl(raw: string | null): Promise<URL> {
  const url = new URL(raw ?? "");
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.href.length > 2000) throw new Error("invalid url");
  await resolvePublic(url.hostname, Number(url.port || (url.protocol === "https:" ? 443 : 80)));
  return url;
}

export interface Page { url: URL; status: number; headers: IncomingHttpHeaders; body: string }

interface Options { statusOnly?: boolean; accept?: string }

/** One request, without following redirects. */
export async function once(url: URL, signal: AbortSignal, { statusOnly, accept = "text/html,application/xhtml+xml" }: Options = {}): Promise<Page> {
  // Connect to the exact IP that was validated, so DNS cannot change in between.
  const address = await resolvePublic(url.hostname, Number(url.port || (url.protocol === "https:" ? 443 : 80)));
  const family = isIP(address);
  return new Promise((resolve, reject) => {
    const req = (url.protocol === "https:" ? https : http)(
      url,
      {
        agent: false,
        signal,
        headers: { "user-agent": BROWSER_UA, accept, "accept-encoding": "gzip, br, deflate", "accept-language": "pt-BR,pt;q=0.9,en;q=0.8" },
        lookup: (_host, options, done) => {
          if (options.all) (done as unknown as (e: null, a: object[]) => void)(null, [{ address, family }]);
          else done(null, address, family);
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const done = (body: string) => { resolve({ url, status, headers: res.headers, body }); res.destroy(); };
        if (statusOnly || (status >= 300 && status < 400)) return done("");
        const encoding = res.headers["content-encoding"];
        const stream: Readable = encoding === "gzip" ? res.pipe(createGunzip()) : encoding === "br" ? res.pipe(createBrotliDecompress()) : encoding === "deflate" ? res.pipe(createInflate()) : res;
        const chunks: Buffer[] = [];
        let size = 0;
        const finish = () => {
          const bytes = Buffer.concat(chunks).subarray(0, MAX_BYTES);
          const charset = /charset=["']?([\w-]+)/i.exec(`${res.headers["content-type"] ?? ""} ${bytes.subarray(0, 2048).toString("latin1")}`)?.[1] ?? "utf-8";
          try { done(new TextDecoder(charset).decode(bytes)); } catch { done(bytes.toString("utf8")); }
        };
        stream.on("data", (chunk: Buffer) => {
          chunks.push(chunk);
          size += chunk.length;
          // Cap after decompression too, against compression bombs.
          if (size >= MAX_BYTES) { stream.removeAllListeners("data"); finish(); }
        });
        stream.on("end", finish);
        stream.on("error", reject);
      },
    );
    req.on("error", reject);
    req.end();
  });
}

/** GET with redirects validated one by one and a single time budget. */
export async function fetchPage(start: URL, timeout = 8000, options: Options = {}): Promise<Page> {
  const signal = AbortSignal.timeout(timeout);
  let url = start;
  for (let hop = 0; hop < 6; hop++) {
    const page = await once(url, signal, options);
    const location = page.headers.location;
    if (page.status < 300 || page.status >= 400 || !location) return page;
    url = new URL(location, url);
    if (!/^https?:$/.test(url.protocol)) throw new Error("blocked protocol");
  }
  throw new Error("too many redirects");
}
