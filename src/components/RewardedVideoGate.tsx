"use client";
import { Play, Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { AD_NETWORK } from "@/lib/site";
import type { Ad } from "@/lib/ads";
import { buildPlaylist, MAX_CLIP, type Clip } from "@/lib/playlist";
import Modal from "./Modal";
import { loadAds } from "./OwnAd";

const TAG = process.env.NEXT_PUBLIC_REWARDED_VIDEO_TAG_URL?.trim() || "";
const HOUSE = process.env.NEXT_PUBLIC_HOUSE_AD_VIDEO_URL?.trim() || "";
export const REWARD_SECONDS = Math.min(60, Math.max(30, Math.round(Number(process.env.NEXT_PUBLIC_REWARD_DURATION_SECONDS)) || 30));
const IMA_SDK = "https://imasdk.googleapis.com/js/sdkloader/ima3.js";

// One or more fixed videos, comma separated. They join the draw with the registered ads.
const FIXED: Ad[] = HOUSE.split(",").map((src) => src.trim()).filter(Boolean).map((src) => ({ id: src, title: "", link: "", media: src, type: "video", places: ["showroom"], weight: 1, active: true, start: "", end: "" }));
const MIN_VIDEOS = Math.min(5, Math.max(1, Math.round(Number(process.env.NEXT_PUBLIC_REWARD_VIDEOS)) || 1));

/* eslint-disable @typescript-eslint/no-explicit-any */
function loadIma(): Promise<any> {
  const w = window as any;
  if (w.google?.ima) return Promise.resolve(w.google.ima);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = IMA_SDK;
    script.onload = () => (w.google?.ima ? resolve(w.google.ima) : reject(new Error("ima")));
    script.onerror = () => { script.remove(); reject(new Error("ima")); };
    document.head.appendChild(script);
  });
}

/** Plays a VAST ad tag with the IMA SDK. Calls onFail so the house video can take over. */
function AdTag({ paused, onFail }: { paused: boolean; onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const manager = useRef<any>(null);

  useEffect(() => {
    let alive = true;
    let loader: any;
    let display: any;
    const fail = () => { if (alive) onFail(); };
    loadIma().then((ima) => {
      if (!alive || !box.current || !video.current) return;
      const width = box.current.clientWidth;
      const height = box.current.clientHeight;
      display = new ima.AdDisplayContainer(box.current, video.current);
      display.initialize();
      loader = new ima.AdsLoader(display);
      loader.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, fail);
      loader.addEventListener(ima.AdsManagerLoadedEvent.Type.ADS_MANAGER_LOADED, (e: any) => {
        manager.current = e.getAdsManager(video.current);
        manager.current.addEventListener(ima.AdErrorEvent.Type.AD_ERROR, fail);
        manager.current.init(width, height, ima.ViewMode.NORMAL);
        manager.current.start();
      });
      const request = new ima.AdsRequest();
      request.adTagUrl = TAG;
      request.linearAdSlotWidth = width;
      request.linearAdSlotHeight = height;
      loader.requestAds(request);
    }).catch(fail);
    return () => {
      alive = false;
      manager.current?.destroy();
      loader?.destroy();
      display?.destroy();
    };
  }, [onFail]);

  useEffect(() => {
    if (paused) manager.current?.pause();
    else manager.current?.resume();
  }, [paused]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
      <video ref={video} playsInline className="size-full" />
      <div ref={box} className="absolute inset-0" />
    </div>
  );
}

export default function RewardedVideoGate({ tool, site = "", download = false, onUnlock, onClose }: { tool: string; site?: string; download?: boolean; onUnlock: () => void; onClose: () => void }) {
  const t = useTranslations("gate");
  const common = useTranslations("common");
  const [started, setStarted] = useState(false);
  const [clips, setClips] = useState<Clip[] | null>(null); // null while drawing
  const [index, setIndex] = useState(0);
  const [position, setPosition] = useState(0); // seconds inside the current video
  const [waited, setWaited] = useState(0); // timer used when there is no video
  const [hidden, setHidden] = useState(false);
  const [muted, setMuted] = useState(false);
  const [tagFailed, setTagFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const useTag = Boolean(TAG) && !tagFailed;
  const playing = !useTag && clips?.length ? clips : null;
  const clip = playing?.[index];

  const total = playing ? playing.reduce((sum, c) => sum + c.seconds, 0) : REWARD_SECONDS;
  const done = playing ? playing.slice(0, index).reduce((sum, c) => sum + c.seconds, 0) + Math.min(position, clip?.seconds ?? 0) : waited;
  const finished = playing ? index >= playing.length : waited >= REWARD_SECONDS;
  const elapsed = finished ? total : done;
  const left = finished ? 0 : Math.max(1, Math.ceil(total - elapsed));

  // Draw the sequence from the registered ads (and the fixed videos).
  useEffect(() => {
    let current = true;
    const ads = AD_NETWORK ? Promise.resolve([] as Ad[]) : loadAds("showroom");
    ads.then((list) => buildPlaylist([...FIXED, ...list], REWARD_SECONDS, MIN_VIDEOS)).then((c) => { if (current) setClips(c); });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    const update = () => setHidden(document.visibilityState !== "visible");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  // Without videos (or with an ad tag), time counts only while the tab is visible.
  useEffect(() => {
    if (!started || hidden || playing) return;
    const timer = setInterval(() => setWaited((s) => Math.min(REWARD_SECONDS, s + 0.25)), 250);
    return () => clearInterval(timer);
  }, [started, hidden, playing]);

  useEffect(() => {
    const player = video.current;
    if (!player || !started) return;
    if (hidden) return player.pause();
    // Sound is allowed after the click; fall back to muted if the browser refuses.
    void player.play().catch(() => {
      player.muted = true;
      setMuted(true);
      void player.play().catch(() => setClips([]));
    });
  }, [started, hidden, clip?.src, index]);

  const next = () => { setPosition(0); setIndex((i) => i + 1); };
  const shown = playing?.[Math.min(index, playing.length - 1)];

  return (
    <Modal title={t("title", { tool })} closeLabel={common("close")} onClose={onClose}>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{t(download ? "bodyDownload" : "body", { tool, site, seconds: clips ? Math.round(total) : REWARD_SECONDS })}</p>

      <div className="mt-4">
        {!started ? (
          <button disabled={!clips} onClick={() => setStarted(true)} className="grid aspect-video w-full place-items-center rounded-xl border border-white/10 bg-black/60 hover:border-cyan-400/50 disabled:opacity-50">
            <span className="brand-bg flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-black"><Play size={16} /> {clips ? t("watch") : t("drawing")}</span>
          </button>
        ) : useTag ? (
          <AdTag paused={hidden} onFail={() => setTagFailed(true)} />
        ) : shown ? (
          <div className="relative">
            <p className="mb-1 flex justify-between text-[11px] uppercase tracking-widest text-zinc-500">
              <span>{t("ad")}</span>
              {playing!.length > 1 && <span data-testid="clip">{t("clip", { n: Math.min(index + 1, playing!.length), total: playing!.length })}</span>}
            </p>
            <video
              ref={video}
              src={shown.src}
              playsInline
              muted={muted}
              onTimeUpdate={(e) => {
                if (index >= playing!.length) return;
                const at = e.currentTarget.currentTime;
                if (at >= MAX_CLIP) next();
                else setPosition(at);
              }}
              onEnded={() => { if (index < playing!.length) next(); }}
              // A broken file leaves the sequence, and the next one takes its place.
              onError={() => setClips((list) => list?.filter((_, i) => i !== index) ?? [])}
              className="aspect-video w-full rounded-xl bg-black object-contain"
            />
            <button onClick={() => setMuted((m) => !m)} aria-label={muted ? t("unmute") : t("mute")} className="absolute bottom-2 right-2 rounded-full bg-black/70 p-2">
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        ) : (
          <div className="ambilight grid aspect-video w-full place-items-center rounded-xl border border-white/10 p-6 text-center">
            <p className="max-w-xs text-sm font-semibold">{t("sponsor")}</p>
          </div>
        )}
      </div>

      {started && shown?.link && (
        <a href={shown.link} target="_blank" rel="sponsored noopener noreferrer" className="mt-2 inline-block text-xs text-cyan-300 underline">{t("visit")}</a>
      )}

      <div role="progressbar" aria-valuemin={0} aria-valuemax={Math.round(total)} aria-valuenow={Math.floor(elapsed)} className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="brand-bg h-full transition-[width] duration-200" style={{ width: `${Math.min(100, (elapsed / total) * 100)}%` }} />
      </div>
      <p data-testid="countdown" className="mt-2 text-center font-mono text-xs text-zinc-400">
        {!started ? "" : finished ? t("ready") : hidden ? t("paused") : t("countdown", { seconds: left })}
      </p>

      <div className="mt-4 flex gap-2">
        <button onClick={onClose} className="flex-1 rounded-full border border-white/15 py-2 text-sm hover:bg-white/10">{t("cancel")}</button>
        <button disabled={!started || !finished} onClick={onUnlock} className="brand-bg flex-1 rounded-full py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-35">{t("finish")}</button>
      </div>
    </Modal>
  );
}
