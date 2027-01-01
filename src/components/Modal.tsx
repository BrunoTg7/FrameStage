"use client";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";

export default function Modal({ title, closeLabel, onClose, children }: { title: string; closeLabel: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="m-auto max-h-[92vh] w-[min(34rem,94vw)] overflow-y-auto rounded-2xl border border-white/15 bg-[#0E0E13] p-5 text-zinc-100 shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-lg font-bold">{title}</h2>
        <button onClick={onClose} aria-label={closeLabel} className="p-1 text-zinc-500 hover:text-white"><X size={18} /></button>
      </div>
      {children}
    </dialog>
  );
}
