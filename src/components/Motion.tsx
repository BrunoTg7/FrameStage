"use client";
import { MotionConfig as Base } from "framer-motion";

export function MotionConfig({ children }: { children: React.ReactNode }) {
  return <Base reducedMotion="user">{children}</Base>;
}
