import type { ApiError, PageSpeedData, SeoData, Strategy } from "@/types/audit";

export class AuditError extends Error {
  constructor(public code: ApiError) { super(code); }
}

const cache = new Map<string, Promise<unknown>>();

/** One request per address: the panels and the report share the answers. */
function get<T>(path: string, fresh: boolean): Promise<T> {
  if (fresh) cache.delete(path);
  let request = cache.get(path) as Promise<T> | undefined;
  if (!request) {
    request = fetch(path).then(async (res) => {
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new AuditError((body as { error?: ApiError }).error ?? "failed");
      return body as T;
    });
    cache.set(path, request);
    request.catch(() => cache.delete(path));
    setTimeout(() => cache.delete(path), 600_000);
  }
  return request;
}

export const getSeo = (url: string, fresh = false) => get<SeoData>(`/api/seo-preview?url=${encodeURIComponent(url)}`, fresh);
export const getPageSpeed = (url: string, strategy: Strategy, locale: string, fresh = false) =>
  get<PageSpeedData>(`/api/pagespeed?${new URLSearchParams({ url, strategy, locale })}`, fresh);
export const errorCode = (error: unknown): ApiError => (error instanceof AuditError ? error.code : "failed");

/** Google sometimes sends the savings in English even when another language is requested. */
export const savings = (value: string, lang: string) => (lang === "pt" ? value.replace(/^Est\.? savings of /i, "Economia estimada de ") : value);
