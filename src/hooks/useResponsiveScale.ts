"use client";
import { useEffect, useRef, useState } from "react";

/** Scale that fits a (width x height) frame into its container and the window height. */
export function useResponsiveScale(width: number, height: number, maxScale = 1) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      if (!el.clientWidth) return; // hidden tab: keep the last scale
      const maxHeight = Math.max(420, window.innerHeight - 190);
      setScale(Math.min(maxScale, el.clientWidth / width, maxHeight / height));
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [width, height, maxScale]);

  return { ref, scale };
}
