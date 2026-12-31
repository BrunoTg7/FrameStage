export type FrameKind = "curved" | "monitor" | "tablet" | "phone";

export interface Device {
  id: string;
  name: string;
  os?: "iOS" | "Android";
  width: number;
  height: number;
  kind: FrameKind;
  cutout?: "island" | "punch" | "camera";
}

export const DEVICES = {
  ultrawide: { id: "ultrawide", name: "Curved Ultrawide", width: 2560, height: 1080, kind: "curved" },
  uwqhd: { id: "uwqhd", name: "Curved Ultrawide QHD", width: 3440, height: 1440, kind: "curved" },
  fullhd: { id: "fullhd", name: "Full HD", width: 1920, height: 1080, kind: "monitor" },
  vertical: { id: "vertical", name: "Pivot / Vertical", width: 1080, height: 1920, kind: "monitor" },
  ipad: { id: "ipad", name: "iPad Pro / Air", os: "iOS", width: 820, height: 1180, kind: "tablet", cutout: "camera" },
  galaxytab: { id: "galaxytab", name: "Galaxy Tab S", os: "Android", width: 800, height: 1280, kind: "tablet", cutout: "camera" },
  iphone: { id: "iphone", name: "iPhone Pro", os: "iOS", width: 393, height: 852, kind: "phone", cutout: "island" },
  android: { id: "android", name: "Galaxy S / Pixel", os: "Android", width: 412, height: 915, kind: "phone", cutout: "punch" },
} satisfies Record<string, Device>;

/** Bezel thickness, in device pixels (scaled together with the screen). */
export const BEZEL: Record<FrameKind, number> = { curved: 22, monitor: 24, tablet: 34, phone: 16 };
export const RADIUS: Record<FrameKind, number> = { curved: 34, monitor: 28, tablet: 62, phone: 68 };
