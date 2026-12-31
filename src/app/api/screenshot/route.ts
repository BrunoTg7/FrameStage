import chromium from "@sparticuz/chromium";
import { existsSync } from "node:fs";
import puppeteer from "puppeteer-core";
import { DEVICES, type Device } from "@/lib/devices";
import { resolvePublic, startGuardProxy } from "@/lib/guard";
import { log, safeUrl } from "@/lib/log";
import { allowCapture } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const fail = (status: number, error: string) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } });

/** On Windows and macOS use the installed Chrome or Edge; on Linux, the bundled Chromium. */
async function browserPath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  if (process.platform === "linux") return chromium.executablePath();
  const found = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].find((p) => existsSync(p));
  if (!found) throw new Error("Chrome não encontrado: defina CHROME_PATH");
  return found;
}

export async function GET(req: Request) {
  // Only our own pages may spend capture quota.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail(403, "forbidden");

  const params = new URL(req.url).searchParams;
  const device = (DEVICES as Record<string, Device>)[params.get("device") ?? ""];
  if (!device || !Object.hasOwn(DEVICES, device.id)) return fail(400, "invalid");

  let target: URL;
  try {
    target = new URL(params.get("url") ?? "");
    if (!/^https?:$/.test(target.protocol) || target.username || target.password || target.href.length > 2000) throw new Error();
    await resolvePublic(target.hostname, Number(target.port || (target.protocol === "https:" ? 443 : 80)));
  } catch {
    return fail(400, "invalid");
  }

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    if (!(await allowCapture(ip))) return fail(429, "limit");
  } catch (error) {
    console.error("rate limit", error);
    return fail(503, "failed");
  }

  const landscape = params.get("landscape") === "1";
  const touch = device.kind === "phone" || device.kind === "tablet";
  const proxy = await startGuardProxy();
  let browser;
  try {
    const executablePath = await browserPath();
    log("captura", `${device.name}: abrindo ${safeUrl(target)}`);
    browser = await puppeteer.launch({
      executablePath,
      headless: process.platform === "linux" ? "shell" : true,
      args: [
        ...(process.platform === "linux" ? chromium.args : []),
        `--proxy-server=${proxy.url}`,
        "--proxy-bypass-list=<-loopback>", // send even localhost through the guard
        "--force-webrtc-ip-handling-policy=disable_non_proxied_udp",
        "--disable-quic",
      ],
      // Keep secrets out of the browser process.
      env: Object.fromEntries(Object.entries(process.env).filter(([k]) => !/TOKEN|SECRET|KEY|PASSWORD/i.test(k))) as Record<string, string>,
    });
    const page = await browser.newPage();
    await page.setViewport({
      width: landscape ? device.height : device.width,
      height: landscape ? device.width : device.height,
      isMobile: touch,
      hasTouch: touch,
    });
    const response = await page.goto(target.href, { waitUntil: "load", timeout: 25_000 });
    if (!response || response.status() >= 400) return fail(502, "failed");
    await new Promise((r) => setTimeout(r, 1500));
    const image = await page.screenshot({ type: "jpeg", quality: 75 });
    log("captura", `${device.name}: pronta`);
    return new Response(Buffer.from(image), {
      headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=300" },
    });
  } catch (error) {
    log("captura", `${device.name}: falhou (${(error as Error).message})`);
    return fail(502, "failed");
  } finally {
    await browser?.close().catch(() => {});
    proxy.close();
  }
}
