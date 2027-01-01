"use client";
import { DEVICES } from "@/lib/devices";
import DeviceFrame, { type StageProps } from "./DeviceFrame";
import Stage from "./Stage";

export default function TabletStage(props: StageProps) {
  const [title, note] = props.t.stages.tablets;
  return (
    <Stage id="tablets" title={title} note={note}>
      <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-2">
        <DeviceFrame {...props} device={DEVICES.ipad} rotatable tilt={22} />
        <DeviceFrame {...props} device={DEVICES.galaxytab} rotatable tilt={-22} />
      </div>
    </Stage>
  );
}
