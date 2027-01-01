import chromium from "@sparticuz/chromium";
import { existsSync } from "node:fs";
import puppeteer, { type Page } from "puppeteer-core";
import { DEVICES, type Device } from "@/lib/devices";
import { resolvePublic, startGuardProxy } from "@/lib/guard";
import { log, safeUrl } from "@/lib/log";
import { allowCapture } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const fail = (status: number, error: string) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } });

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Fonts and images must be ready, or the capture shows fallback text and holes. */
async function settleAssets(page: Page) {
  await Promise.all([
    page.evaluate(() => document.fonts.ready.then(() => undefined)).catch(() => {}),
    page.evaluate(() =>
      Promise.all(
        Array.from(document.images)
          .filter((img) => !img.complete)
          .slice(0, 40)
          .map((img) => Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 3_000))])),
      ),
    ).catch(() => {}),
  ]);
}

/** Skeletons and late renders resize the page; wait until it stops moving. */
async function settleLayout(page: Page) {
  let last = -1;
  for (let i = 0; i < 6; i++) {
    const height = await page
      .evaluate(() => Math.max(document.body?.scrollHeight ?? 0, document.documentElement.scrollHeight))
      .catch(() => -1);
    if (height > 0 && height === last) break;
    last = height;
    await wait(300);
  }
}

/** A nearly empty page usually means hydration that has not finished yet. */
async function looksEmpty(page: Page) {
  return page
    .evaluate(() => (document.body?.innerText ?? "").trim().length < 20 && document.images.length === 0)
    .catch(() => false);
}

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
      // Sharper image for exports of small screens; big ones would exceed the response limit.
      deviceScaleFactor: params.get("scale") === "2" && device.width < 1100 ? 2 : 1,
    });
    const response = await page.goto(target.href, { waitUntil: "domcontentloaded", timeout: 25_000 });
    if (!response || response.status() >= 400) return fail(502, "failed");
    // SPAs render after the load event; let the network settle. The cap keeps sites with
    // polling or analytics from hanging the capture, and the fallbacks below finish the job.
    await page.waitForNetworkIdle({ idleTime: 500, timeout: 8_000 }).catch(() => {});
    await settleAssets(page);
    await settleLayout(page);
    if (await looksEmpty(page)) {
      await wait(2_000);
      await settleAssets(page);
    }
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
