"use client";
import { createContext, useContext, useState } from "react";
import RewardedVideoGate from "@/components/RewardedVideoGate";
import { useKept } from "@/lib/keep";

const Gate = createContext<(action: () => void) => void>((action) => action());
export const useDownloadGate = () => useContext(Gate);

/** Downloads of a tool are released after its video, while the page stays open. */
export function DownloadGate({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useKept(`${id}.unlocked`, false);
  const [pending, setPending] = useState<{ action: () => void } | null>(null);
  return (
    <Gate.Provider value={(action) => (unlocked ? action() : setPending({ action }))}>
      {children}
      {pending && (
        <RewardedVideoGate
          tool={title}
          download
          onClose={() => setPending(null)}
          onUnlock={() => { setUnlocked(true); setPending(null); pending.action(); }}
        />
      )}
    </Gate.Provider>
  );
}
