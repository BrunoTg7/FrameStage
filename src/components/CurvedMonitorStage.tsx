"use client";
import { useState } from "react";
import { DEVICES } from "@/lib/devices";
import DeviceFrame, { type StageProps } from "./DeviceFrame";
import Stage from "./Stage";

export default function CurvedMonitorStage(props: StageProps) {
  const [qhd, setQhd] = useState(false);
  const [title, note] = props.t.stages.curved;
  return (
    <Stage
      id="curved"
      title={title}
      note={note}
      action={
        <div className="mt-4 inline-flex rounded-full border border-white/10 p-1 font-mono text-xs">
          {[DEVICES.ultrawide, DEVICES.uwqhd].map((d, i) => (
            <button key={d.id} onClick={() => setQhd(i === 1)} aria-pressed={qhd === (i === 1)} className="rounded-full px-3 py-1 text-zinc-400 aria-pressed:bg-white/10 aria-pressed:text-white">
              {d.width}×{d.height}
            </button>
          ))}
        </div>
      }
    >
      <DeviceFrame {...props} device={qhd ? DEVICES.uwqhd : DEVICES.ultrawide} />
    </Stage>
  );
}
