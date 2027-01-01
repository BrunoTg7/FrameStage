"use client";
import { useCapture } from "@/hooks/useCapture";
import { useResponsiveScale } from "@/hooks/useResponsiveScale";
import { BEZEL, RADIUS, type Device } from "@/lib/devices";
import type { Dict } from "@/lib/i18n";
import { isMixedContent } from "@/lib/url";
import { useTranslations } from "next-intl";
import { motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Camera, ExternalLink, Play, RefreshCw, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface StageProps {
  url: string | null;
  flat: boolean;
  t: Dict;
  checking: boolean;
  blocked: string | null;
  /** Opens a tool tab (asking for the video first if needed). */
  onAudit: (tool: "seo" | "pagespeed") => void;
}

interface Props extends StageProps {
  device: Device;
  rotatable?: boolean;
  /** rotateY in degrees while in 3D mode */
  tilt?: number;
}

export default function DeviceFrame({ device, url, flat, t, checking, blocked, onAudit, rotatable, tilt = 0 }: Props) {
  const notice = useTranslations("blocked");
  const [landscape, setLandscape] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const holder = useRef<HTMLDivElement>(null);
  const near = useInView(holder, { once: true, margin: "600px 0px" });

  const width = landscape ? device.height : device.width;
  const height = landscape ? device.width : device.height;
  const bezel = BEZEL[device.kind];
  const outerW = width + bezel * 2;
  const outerH = height + bezel * 2;
  const isCurved = device.kind === "curved";
  const isMonitor = device.kind === "monitor" || isCurved;
  const isPhone = device.kind === "phone";
  const standH = isMonitor ? 190 : 0;
  // In 3D the near edge grows with perspective, so leave some room at the sides.
  const { ref, scale } = useResponsiveScale(flat ? outerW : outerW * 1.1, outerH + standH);

  const src = url ?? "/demo.html";
  const mixed = url ? isMixedContent(url) : false;
  const capturable = Boolean(url) && !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])([:/]|$)/.test(url ?? "");
  const [shotFor, setShotFor] = useState<string | null>(null);
  const auto = capturable && Boolean(blocked);
  const shooting = auto || (capturable && shotFor === url);
  const shot = useCapture(shooting && near ? url : null, device.id, landscape, reloadKey);

  const button =
    "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0E0E13] px-3 py-1.5 text-xs text-zinc-300 hover:border-white/30 hover:text-white";

  // 3D pose: a base angle that turns with the scroll and follows the mouse.
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: holder, offset: ["start end", "end start"] });
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const spring = { stiffness: 90, damping: 18 };
  const power = useSpring(flat ? 0 : 1, spring);
  useEffect(() => { power.set(flat ? 0 : 1); }, [flat, power]);
  const baseX = isCurved ? 9 : isMonitor ? 6 : 8;
  const rotateX = useSpring(
    useTransform(() => power.get() * (baseX + (still ? 0 : (0.5 - scrollYProgress.get()) * 14 - pointerY.get() * 8))),
    spring,
  );
  const rotateY = useSpring(
    useTransform(() => power.get() * (tilt + (still ? 0 : (scrollYProgress.get() - 0.5) * (tilt ? -tilt * 0.7 : 12) + pointerX.get() * 14))),
    spring,
  );
  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    pointerX.set((e.clientX - box.left) / box.width - 0.5);
    pointerY.set((e.clientY - box.top) / box.height - 0.5);
  };
  /** Side thickness of the body, in screen pixels. */
  const depth = isPhone ? 14 : device.kind === "tablet" ? 16 : 26;
  const radius = isCurved ? 34 : RADIUS[device.kind];

  return (
    <div ref={holder} className="flex w-full min-w-0 flex-col items-center gap-4 overflow-x-clip">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <h3 className="text-sm font-semibold">{device.name}</h3>
        <span className="font-mono text-xs text-zinc-400" data-testid={`res-${device.id}`}>
          {width} × {height}
          <span className="inline-block min-w-[6ch]">{scale > 0 && ` · ${Math.round(scale * 100)}%`}</span>
        </span>
        {rotatable && (
          <button className={button} onClick={() => setLandscape((v) => !v)}>
            <RotateCw size={13} /> {t.rotate}
          </button>
        )}
        <button className={button} onClick={() => setReloadKey((k) => k + 1)}>
          <RefreshCw size={13} /> {t.reload}
        </button>
        {capturable && !auto && (
          <button className={button} aria-pressed={shooting} onClick={() => setShotFor(shooting ? null : url)}>
            {shooting ? <Play size={13} /> : <Camera size={13} />} {shooting ? t.live : t.capture}
          </button>
        )}
        {url && (
          <a className={button} href={url} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={13} /> {t.open}
          </a>
        )}
      </div>

      <div
        ref={ref}
        onPointerMove={follow}
        onPointerLeave={() => { pointerX.set(0); pointerY.set(0); }}
        className="flex w-full justify-center overflow-x-clip py-8 [perspective:1400px]"
      >
        <motion.div
          className="relative [transform-style:preserve-3d]"
          style={{
            // Reserve the final space before the scale is measured, so the page does not jump.
            ...(scale
              ? { width: outerW * scale, height: (outerH + standH) * scale }
              : { width: `min(${flat ? 100 : 90.9}%, ${outerW}px, max(420px, 100vh - 190px) * ${outerW / (outerH + standH)})`, aspectRatio: `${outerW} / ${outerH + standH}` }),
            rotateX,
            rotateY,
          }}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            aria-hidden
            className="ambilight pointer-events-none absolute -inset-6 -z-10 rounded-[40px] opacity-60 blur-3xl"
            style={{ transform: "translateZ(-90px)" }}
          />
          {!flat && (
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-x-[8%] -bottom-6 h-12 rounded-[50%] bg-black blur-xl"
              style={{ transform: "translateZ(-40px)", boxShadow: "0 0 60px 10px rgba(59,130,246,0.25)" }}
            />
          )}

          <div
            className="absolute left-0 top-0 origin-top-left [transform-style:preserve-3d]"
            style={{ width: outerW, height: outerH + standH, transform: `scale(${scale})` }}
          >
            {!flat &&
              Array.from({ length: depth / 2 }, (_, i) => (
                <div
                  key={i}
                  aria-hidden
                  className="pointer-events-none absolute left-0 top-0"
                  style={{
                    width: outerW,
                    height: outerH,
                    borderRadius: radius,
                    // Lighter rim on the first and last slices reads as a metal edge.
                    background: i === 0 || i === depth / 2 - 1 ? "#a1a1aa" : "#3f3f46",
                    transform: `translateZ(${-(i + 1) * 2}px)`,
                  }}
                />
              ))}
            <div
              className={`relative border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.75)] ${
                device.id === "ipad"
                  ? "bg-gradient-to-br from-zinc-500 to-zinc-700"
                  : "bg-gradient-to-b from-zinc-800 via-zinc-900 to-black"
              }`}
              style={{
                width: outerW,
                height: outerH,
                padding: bezel - 1,
                borderRadius: radius,
              }}
            >
              <div
                data-screen={device.id}
                className={`relative bg-white ${isPhone ? "overflow-hidden" : "overflow-auto"}`}
                style={{
                  width,
                  height,
                  borderRadius: isCurved ? 26 : Math.max(8, RADIUS[device.kind] - bezel),
                  boxShadow: isCurved ? "inset 0 0 90px rgba(0, 0, 0, 0.28)" : undefined,
                }}
              >
                {near && scale > 0 && !mixed && !shooting && !checking && !blocked && (
                  <iframe
                    key={`${src}-${reloadKey}`}
                    src={src}
                    title={`${device.name} ${width}×${height}`}
                    width={width}
                    height={height}
                    scrolling={isPhone ? "no" : "yes"}
                    className={`block h-full w-full border-0 ${isPhone ? "pointer-events-none overflow-hidden" : ""}`}
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                    allow="local-network-access; loopback-network; local-network"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                )}

                {shooting &&
                  (shot.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={shot.image}
                      alt={`${device.name} ${width}×${height}`}
                      width={width}
                      height={height}
                      className={`block ${isPhone ? "h-full w-full overflow-hidden object-cover object-top" : ""}`}
                    />
                  ) : (
                    <div
                      role="status"
                      className="pointer-events-auto flex h-full flex-col items-center justify-center gap-[1em] bg-zinc-100 p-[1.5em] text-center text-zinc-700"
                      style={{ fontSize: Math.max(16, 13 / (scale || 1)) }}
                    >
                      <p>{shot.error === "limit" ? t.captureLimit : shot.error ? t.captureFail : t.capturing}</p>
                      {auto && shot.error && (
                        <>
                          <p className="font-semibold">{notice("notice")}</p>
                          <button onClick={() => onAudit("seo")} className="rounded-full bg-zinc-900 px-[1.2em] py-[0.4em] text-white">{notice("seo")}</button>
                          <button onClick={() => onAudit("pagespeed")} className="rounded-full bg-zinc-900 px-[1.2em] py-[0.4em] text-white">{notice("performance")}</button>
                        </>
                      )}
                    </div>
                  ))}

                {!mixed && !shooting && checking && (
                  <p
                    className="grid h-full place-content-center bg-zinc-100 p-10 text-center text-zinc-700"
                    style={{ fontSize: Math.max(16, 14 / (scale || 1)) }}
                  >
                    {t.checking}
                  </p>
                )}

                {mixed && !shooting && (
                  <p className="grid h-full place-items-center p-10 text-center text-2xl text-zinc-700">{t.mixed}</p>
                )}

                {isCurved && !flat && (
                  <>
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/25 via-white/10 to-transparent"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 right-0 w-[7%] bg-gradient-to-l from-black/25 via-white/10 to-transparent"
                    />
                  </>
                )}

                {!flat && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.04)_28%,transparent_42%)]"
                  />
                )}

                {!flat && !landscape && device.cutout === "island" && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-[11px] h-[35px] w-[122px] -translate-x-1/2 rounded-full bg-black"
                  />
                )}
                {!flat && !landscape && device.cutout === "punch" && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-[12px] size-[18px] -translate-x-1/2 rounded-full bg-black"
                  />
                )}
              </div>

              {device.cutout === "camera" && (
                <span
                  aria-hidden
                  className="absolute size-[10px] rounded-full bg-sky-950 ring-2 ring-black"
                  style={
                    landscape
                      ? { left: bezel / 2 - 5, top: "calc(50% - 5px)" }
                      : { top: bezel / 2 - 5, left: "calc(50% - 5px)" }
                  }
                />
              )}
            </div>

            {isMonitor && (
              <div aria-hidden className="flex flex-col items-center">
                <div className="h-[160px] w-[14%] bg-gradient-to-r from-zinc-800 via-zinc-500 to-zinc-800" />
                <div className="h-[30px] w-[36%] rounded-[50%_50%_12px_12px] bg-gradient-to-b from-zinc-500 to-zinc-800" />
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {auto && (
        <div role="note" className="flex max-w-md flex-col items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-400/5 px-4 py-3 text-center">
          <p className="text-xs text-amber-200">{notice("notice")}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button className={button} onClick={() => onAudit("seo")}>{notice("seo")}</button>
            <button className={button} onClick={() => onAudit("pagespeed")}>{notice("performance")}</button>
          </div>
        </div>
      )}

      {url && !auto && (
        <p className="max-w-md text-center text-xs text-zinc-500">
          {shooting ? t.captureNote : mixed ? t.mixed : t.blocked}
        </p>
      )}
    </div>
  );
}