"use client";
import { useCapture } from "@/hooks/useCapture";
import { useResponsiveScale } from "@/hooks/useResponsiveScale";
import { BEZEL, RADIUS, type Device } from "@/lib/devices";
import type { Dict } from "@/lib/i18n";
import { isMixedContent } from "@/lib/url";
import { motion, useInView } from "framer-motion";
import { Camera, ExternalLink, Play, RefreshCw, RotateCw } from "lucide-react";
import { useRef, useState } from "react";

export interface StageProps {
  url: string | null;
  flat: boolean;
  t: Dict;
  checking: boolean;
  blocked: string | null;
}

interface Props extends StageProps {
  device: Device;
  rotatable?: boolean;
  /** rotateY in degrees while in 3D mode */
  tilt?: number;
}

export default function DeviceFrame({ device, url, flat, t, checking, blocked, rotatable, tilt = 0 }: Props) {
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
  const { ref, scale } = useResponsiveScale(outerW, outerH + standH);

  const src = url ?? "/demo.html";
  const mixed = url ? isMixedContent(url) : false;
  const capturable = Boolean(url) && !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])([:/]|$)/.test(url ?? "");
  const [shotFor, setShotFor] = useState<string | null>(null);
  const auto = capturable && Boolean(blocked);
  const shooting = auto || (capturable && shotFor === url);
  const shot = useCapture(shooting && near ? url : null, device.id, landscape, reloadKey);

  const button =
    "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0E0E13] px-3 py-1.5 text-xs text-zinc-300 hover:border-white/30 hover:text-white";

  const targetRotateX = flat ? 0 : isCurved ? 2.5 : isMonitor ? 1.5 : 3;
  const targetRotateY = flat ? 0 : Math.max(-8, Math.min(8, tilt * 0.45));

  return (
    <div ref={holder} className="flex w-full min-w-0 flex-col items-center gap-4 overflow-x-clip">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <h3 className="text-sm font-semibold">{device.name}</h3>
        <span className="font-mono text-xs text-zinc-400" data-testid={`res-${device.id}`}>
          {width} × {height}
          {scale > 0 && ` · ${Math.round(scale * 100)}%`}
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

      <div ref={ref} className="flex w-full justify-center overflow-x-clip py-4 [perspective:2400px]">
        <motion.div
          className="relative will-change-transform [transform-style:preserve-3d]"
          style={{ width: outerW * scale, height: (outerH + standH) * scale }}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          animate={{ rotateX: targetRotateX, rotateY: targetRotateY }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            aria-hidden
            className="ambilight pointer-events-none absolute -inset-6 -z-10 rounded-[40px] opacity-60 blur-3xl"
          />

          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{ width: outerW, height: outerH + standH, transform: `scale(${scale})` }}
          >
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
                borderRadius: isCurved ? 34 : RADIUS[device.kind],
              }}
            >
              <div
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
                    <p
                      role="status"
                      className="grid h-full place-items-center bg-zinc-100 p-10 text-center text-zinc-700"
                      style={{ fontSize: Math.max(16, 14 / (scale || 1)) }}
                    >
                      {shot.error === "limit" ? t.captureLimit : shot.error ? t.captureFail : t.capturing}
                    </p>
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

      {url && !auto && (
        <p className="max-w-md text-center text-xs text-zinc-500">
          {shooting ? t.captureNote : mixed ? t.mixed : t.blocked}
        </p>
      )}
    </div>
  );
}