"use client";
import { useEffect, useState } from "react";

export default function VisitCounter({ lang }: { lang: string }) {
  const [total, setTotal] = useState<number | null>(null);
  useEffect(() => {
    fetch("/api/visits", { method: "POST" })
      .then((r) => r.json())
      .then((d: { total: number | null }) => setTotal(d.total))
      .catch(() => {});
  }, []);
  if (total === null) return null;
  return (
    <p data-testid="visits" className="mt-3 font-mono text-xs">
      {total.toLocaleString(lang === "en" ? "en-US" : "pt-BR")} {lang === "en" ? "visits" : "visitas"}
    </p>
  );
}
