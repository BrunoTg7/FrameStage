import { BEZEL, RADIUS, type Device } from "@/lib/devices";

export interface MockupProps {
  device: Device;
  /** Data URL of the screen; null draws a placeholder. */
  screen: string | null;
  studio: boolean;
  angle: boolean;
  placeholder: string;
}

const PADDING = 140;

export function mockupSize(device: Device) {
  const bezel = BEZEL[device.kind];
  const stand = device.kind === "monitor" || device.kind === "curved" ? 190 : 0;
  return { width: device.width + bezel * 2 + PADDING * 2, height: device.height + bezel * 2 + stand + PADDING * 2, stand };
}

/** Flat drawing of a device with inline styles only, so it renders the same in the PNG. */
export default function Mockup({ device, screen, studio, angle, placeholder }: MockupProps) {
  const bezel = BEZEL[device.kind];
  const radius = RADIUS[device.kind];
  const { width, height, stand } = mockupSize(device);
  const outer = device.width + bezel * 2;
  return (
    <div
      style={{
        width,
        height,
        padding: PADDING,
        boxSizing: "border-box",
        background: studio
          ? "radial-gradient(60% 55% at 25% 30%, rgba(6,182,212,0.28), transparent 70%), radial-gradient(60% 55% at 80% 70%, rgba(168,85,247,0.28), transparent 70%), #070709"
          : "transparent",
      }}
    >
      <div style={{ transform: angle ? `perspective(${width * 1.6}px) rotateY(-16deg) rotateX(5deg) scale(0.96)` : "none", transformOrigin: "50% 50%" }}>
        <div
          style={{
            position: "relative",
            width: outer,
            height: device.height + bezel * 2,
            boxSizing: "border-box",
            padding: bezel,
            borderRadius: radius,
            background: device.id === "ipad" ? "linear-gradient(135deg,#71717a,#3f3f46)" : "linear-gradient(180deg,#27272a,#000)",
            boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.18), 0 40px 90px rgba(0,0,0,0.65)",
          }}
        >
          <div style={{ width: device.width, height: device.height, overflow: "hidden", borderRadius: Math.max(8, radius - bezel), background: "#18181b", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {screen ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={screen} alt="" width={device.width} height={device.height} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
            ) : (
              <span style={{ color: "#a1a1aa", fontFamily: "sans-serif", fontSize: Math.round(device.width / 22), textAlign: "center", padding: 24 }}>{placeholder}</span>
            )}
          </div>
          {(device.cutout === "island" || device.cutout === "punch") && (
            <span style={{ position: "absolute", top: bezel + 11, left: "50%", transform: "translateX(-50%)", width: device.cutout === "island" ? 122 : 18, height: device.cutout === "island" ? 35 : 18, borderRadius: 99, background: "#000" }} />
          )}
        </div>
        {stand > 0 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: outer }}>
            <div style={{ height: 160, width: outer * 0.14, background: "linear-gradient(90deg,#27272a,#71717a,#27272a)" }} />
            <div style={{ height: 30, width: outer * 0.36, borderRadius: "50% 50% 12px 12px", background: "linear-gradient(180deg,#71717a,#27272a)" }} />
          </div>
        )}
      </div>
    </div>
  );
}
