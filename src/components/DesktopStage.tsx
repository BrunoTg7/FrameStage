"use client";
import { useState } from "react";
import { DEVICES } from "@/lib/devices";
import DeviceFrame, { type StageProps } from "./DeviceFrame";
import Stage from "./Stage";

export default function DesktopStage(props: StageProps) {
  const [side, setSide] = useState(false);
  const [title, note] = props.t.stages.desktop;
  return (
    <Stage
      id="desktop"
      title={title}
      note={note}
      action={
        <div className="mt-4 hidden rounded-full border border-white/10 p-1 text-xs xl:inline-flex">
          {[props.t.stacked, props.t.side].map((label, i) => (
            <button key={label} onClick={() => setSide(i === 1)} aria-pressed={side === (i === 1)} className="rounded-full px-3 py-1 text-zinc-400 aria-pressed:bg-white/10 aria-pressed:text-white">
              {label}
            </button>
          ))}
        </div>
      }
    >
      <div className={`grid grid-cols-1 gap-20 ${side ? "xl:grid-cols-[2fr_1fr] xl:items-end xl:gap-8" : ""}`}>
        <DeviceFrame {...props} device={DEVICES.fullhd} tilt={-13} />
        <div id="vertical" className="min-w-0 scroll-mt-40 sm:scroll-mt-28">
          <DeviceFrame {...props} device={DEVICES.vertical} tilt={20} />
        </div>
      </div>
    </Stage>
  );
}
