"use client";
import { useEffect, useState } from "react";

/**
 * Changing language reloads the page. Values declared with useKept travel to the other
 * language. They are read once and expire quickly: reloading starts clean.
 */
const KEY = "framestage:typed";
const DB = "framestage";
const live = new Map<string, unknown>();
const liveFiles = new Map<string, File[]>();
let carried: { values: Record<string, unknown>; files: string[] } | undefined;

function take() {
  if (carried) return carried;
  carried = { values: {}, files: [] };
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as { at: number; values: Record<string, unknown>; files: string[] } | null;
    sessionStorage.removeItem(KEY);
    if (saved && Date.now() - saved.at < 30_000) carried = saved;
  } catch { /* private mode */ }
  return carried;
}

// Chosen images do not fit in sessionStorage, so they wait in IndexedDB.
function store<T>(run: (files: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore("files");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("files", "readwrite");
      const request = run(tx.objectStore("files"));
      tx.oncomplete = () => { open.result.close(); resolve(request.result); };
      tx.onerror = () => { open.result.close(); reject(tx.error); };
    };
  });
}

export async function keepForLanguageSwitch() {
  const files: string[] = [];
  try {
    await store((s) => s.clear());
    for (const [key, list] of liveFiles) {
      if (!list.length) continue;
      await store((s) => s.put(list, key));
      files.push(key);
    }
  } catch { /* the text still travels */ }
  try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), values: Object.fromEntries(live), files })); } catch { /* private mode */ }
}

export function useKept<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const saved = take().values[key];
    if (saved !== undefined) setValue(saved as T);
    setReady(true);
  }, [key]);
  useEffect(() => { if (ready) live.set(key, value); }, [key, value, ready]);
  return [value, setValue] as const;
}

const reading = new Map<string, Promise<File[] | undefined>>();

export function useKeptFiles(key: string) {
  const [files, setFiles] = useState<File[]>([]);
  useEffect(() => {
    if (!take().files.includes(key)) return;
    if (!reading.has(key)) {
      reading.set(key, store<File[] | undefined>((s) => s.get(key)).then(async (list) => { await store((s) => s.delete(key)); return list; }).catch(() => undefined));
    }
    let current = true;
    void reading.get(key)!.then((list) => { if (current && list?.length) setFiles(list); });
    return () => { current = false; };
  }, [key]);
  useEffect(() => { liveFiles.set(key, files); }, [key, files]);
  return [files, setFiles] as const;
}
