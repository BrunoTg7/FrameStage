"use client";
import { useEffect, useState } from "react";

// One capture at a time, so a visitor cannot start seven browsers at once.
let queue: Promise<unknown> = Promise.resolve();

export function useCapture(url: string | null, device: string, landscape: boolean, reloadKey: number) {
  const key = url ? `${url}|${device}|${landscape}|${reloadKey}` : "";
  const [state, setState] = useState<{ key: string; image?: string; error?: string }>({ key: "" });

  useEffect(() => {
    if (!url) return;
    const abort = new AbortController();
    let image: string | undefined;
    const run = async () => {
      if (abort.signal.aborted) return;
      try {
        const query = new URLSearchParams({ url, device, landscape: landscape ? "1" : "0", r: String(reloadKey) });
        const res = await fetch(`/api/screenshot?${query}`, { signal: abort.signal });
        if (!res.ok) return setState({ key, error: res.status === 429 ? "limit" : "failed" });
        image = URL.createObjectURL(await res.blob());
        if (abort.signal.aborted) return URL.revokeObjectURL(image);
        setState({ key, image });
      } catch {
        if (!abort.signal.aborted) setState({ key, error: "failed" });
      }
    };
    queue = queue.then(run);
    return () => {
      abort.abort();
      if (image) URL.revokeObjectURL(image);
    };
  }, [key, url, device, landscape, reloadKey]);

  // Ignore results that belong to a previous URL or orientation.
  return state.key === key ? state : { key, image: undefined, error: undefined };
}
