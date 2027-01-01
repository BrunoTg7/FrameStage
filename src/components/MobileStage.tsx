"use client";
import { DEVICES } from "@/lib/devices";
import DeviceFrame, { type StageProps } from "./DeviceFrame";
import Stage from "./Stage";

export default function MobileStage(props: StageProps) {
  const [title, note] = props.t.stages.mobile;
  return (
    <Stage id="mobile" title={title} note={note}>
      <div className="mx-auto grid max-w-4xl grid-cols-1 items-start gap-16 md:grid-cols-2">
        <DeviceFrame {...props} device={DEVICES.iphone} rotatable tilt={28} />
        <DeviceFrame {...props} device={DEVICES.android} rotatable tilt={-28} />
      </div>
    </Stage>
  );
}
