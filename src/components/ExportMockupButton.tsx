"use client";
import { toPng } from "html-to-image";
import { Download, Lock, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { DEVICES, type Device } from "@/lib/devices";
import Mockup, { mockupSize } from "./Mockup";
import Modal from "./Modal";

interface Props {
  url: string | null;
  unlocked: boolean;
  /** Runs the action now, or after the rewarded video. */
  gate: (action: () => void) => void;
  onNeedUrl: () => void;
  /** Puts the showroom in flat mode for a screen capture and returns a restore function. */
  prepareScreenCapture: () => () => void;
}

const isLocal = (url: string) => /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])([:/]|$)/.test(url);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

export default function ExportMockupButton({ url, unlocked, gate, onNeedUrl, prepareScreenCapture }: Props) {
  const t = useTranslations("export");
  const tabs = useTranslations("tabs");
  const common = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [deviceId, setDeviceId] = useState<keyof typeof DEVICES>("iphone");
  const [studio, setStudio] = useState(true);
  const [angle, setAngle] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [fallback, setFallback] = useState(false);
  const running = useRef(false);
  const device: Device = DEVICES[deviceId];

  const download = async (screen: string | null) => {
    // Render off screen, then turn that node into a PNG.
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-100000px;top:0;";
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      flushSync(() => root.render(<Mockup device={device} screen={screen} studio={studio} angle={angle} placeholder={t("placeholder")} />));
      const node = host.firstElementChild as HTMLElement;
      await Promise.all(Array.from(node.querySelectorAll("img"), (img) => img.decode().catch(() => {})));
      const { width, height } = mockupSize(device);
      // 2x, lowered only for huge monitors: browsers limit the canvas area.
      const pixelRatio = Math.min(2, Math.sqrt(24_000_000 / (width * height)));
      const png = await toPng(node, { pixelRatio, width, height, skipFonts: true });
      const host_ = url ? new URL(url).hostname.replace(/[^a-z0-9.-]/gi, "").replace(/\./g, "-") : "demo";
      const link = document.createElement("a");
      link.href = png;
      link.download = `framestage-${host_}-${new Date().toISOString().replace(/\D/g, "").slice(0, 14)}.png`;
      link.click();
      setMessage(t("done"));
    } finally {
      root.unmount();
      host.remove();
    }
  };

  const run = async (task: () => Promise<void>) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setMessage("");
    try {
      await task();
    } catch {
      setMessage(common("failed"));
    } finally {
      running.current = false;
      setBusy(false);
    }
  };

  const fromServer = () =>
    run(async () => {
      setFallback(false);
      if (!url || isLocal(url)) return setFallback(true);
      const query = new URLSearchParams({ url, device: device.id, landscape: "0", scale: "2" });
      const res = await fetch(`/api/screenshot?${query}`).catch(() => null);
      if (!res?.ok) return setFallback(true);
      await download(await toDataUrl(await res.blob()));
    });

  const fromScreen = () =>
    run(async () => {
      let stream: MediaStream;
      try {
        // Must be the first await after the click.
        stream = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: "browser" }, audio: false, preferCurrentTab: true } as DisplayMediaStreamOptions);
      } catch {
        return setMessage(t("cancelled"));
      }
      let restore = () => {};
      try {
        if (stream.getVideoTracks()[0].getSettings().displaySurface !== "browser") return setMessage(t("wrongSurface"));
        setOpen(false);
        restore = prepareScreenCapture();
        await sleep(300);
        const target = document.querySelector<HTMLElement>(`[data-screen="${device.id}"]`);
        if (!target) { setOpen(true); return setMessage(t("notShown")); }
        target.scrollIntoView({ block: "center", behavior: "instant" });
        await sleep(2500);
        const video = document.createElement("video");
        video.srcObject = stream;
        video.muted = true;
        await video.play();
        await sleep(300);
        const factor = video.videoWidth / window.innerWidth;
        // Another tab or window would have a different shape.
        if (Math.abs(video.videoHeight / factor - window.innerHeight) > window.innerHeight * 0.06) { setOpen(true); return setMessage(t("wrongSurface")); }
        const box = target.getBoundingClientRect();
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(box.width * factor);
        canvas.height = Math.round(box.height * factor);
        canvas.getContext("2d")!.drawImage(video, box.left * factor, box.top * factor, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
        await download(canvas.toDataURL("image/png"));
        setOpen(true);
        setFallback(false);
      } finally {
        stream.getTracks().forEach((track) => track.stop());
        restore();
      }
    });

  const canShare = typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getDisplayMedia);
  const choice = "rounded-full px-3 py-1 text-zinc-400 aria-pressed:bg-white/10 aria-pressed:text-white";

  return (
    <>
      <button
        onClick={() => (url ? gate(() => { setMessage(""); setFallback(false); setOpen(true); }) : onNeedUrl())}
        className="flex shrink-0 items-center gap-1 rounded-full border border-cyan-400/40 px-2 py-1.5 sm:gap-1.5 sm:px-3 text-xs font-semibold text-cyan-300 hover:bg-cyan-400/10"
      >
        <Download size={14} /> <span className="sr-only sm:not-sr-only">{tabs("export")}</span>
        {unlocked ? <CheckCircle2 size={13} className="text-emerald-400" aria-label={tabs("unlocked")} /> : <Lock size={13} className="text-zinc-500" aria-label={tabs("locked")} />}
      </button>

      {open && (
        <Modal title={t("title")} closeLabel={common("close")} onClose={() => setOpen(false)}>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">{t("about")}</p>
          <label className="mt-4 block text-xs text-zinc-500">
            {t("device")}
            <select value={deviceId} onChange={(e) => { setDeviceId(e.target.value as keyof typeof DEVICES); setFallback(false); setMessage(""); }} className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-sm text-zinc-100">
              {Object.entries(DEVICES).map(([id, d]) => <option key={id} value={id}>{d.name} ({d.width}×{d.height})</option>)}
            </select>
          </label>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-xs text-zinc-500">{t("background")}</span>
            <span className="inline-flex rounded-full border border-white/10 p-1 text-xs">
              <button onClick={() => setStudio(true)} aria-pressed={studio} className={choice}>{t("studio")}</button>
              <button onClick={() => setStudio(false)} aria-pressed={!studio} className={choice}>{t("transparent")}</button>
            </span>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-zinc-300">
            <input type="checkbox" checked={angle} onChange={(e) => setAngle(e.target.checked)} /> {t("angle")}
          </label>
          <p className="mt-3 text-xs text-zinc-500">{t("note")}</p>
          <button disabled={busy} onClick={fromServer} className="brand-bg mt-4 w-full rounded-full py-2 text-sm font-semibold text-black disabled:opacity-50">{busy ? t("working") : t("download")}</button>

          {fallback && (
            <div role="alert" className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/5 p-3 text-sm">
              <p className="text-amber-200">{t("failed")} {t("choose")}</p>
              <div className="mt-3 flex flex-col gap-2">
                <button disabled={busy} onClick={() => run(() => download(null))} className="rounded-full border border-white/20 py-1.5 hover:bg-white/10">{t("frameOnly")}</button>
                {canShare && (
                  <>
                    <button disabled={busy} onClick={fromScreen} className="rounded-full border border-white/20 py-1.5 hover:bg-white/10">{t("screen")}</button>
                    <p className="text-xs text-zinc-500">{t("screenHint")}</p>
                  </>
                )}
              </div>
            </div>
          )}
          <p role="status" className="mt-3 min-h-5 text-center text-sm text-zinc-300">{message}</p>
        </Modal>
      )}
    </>
  );
}
