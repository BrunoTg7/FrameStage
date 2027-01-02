import type { ApiError, PageSpeedData, SeoData, Strategy } from "@/types/audit";

export class AuditError extends Error {
  constructor(public code: ApiError) { super(code); }
}

const cache = new Map<string, Promise<unknown>>();
const answers = new Map<string, unknown>();

function keepFor(path: string) {
  setTimeout(() => {
    cache.delete(path);
    answers.delete(path);
  }, 600_000);
}

/** One request per address: the panels and the report share the answers. */
function get<T>(path: string, fresh: boolean): Promise<T> {
  if (fresh) {
    cache.delete(path);
    answers.delete(path);
  }
  let request = cache.get(path) as Promise<T> | undefined;
  if (!request) {
    request = fetch(path).then(async (res) => {
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new AuditError((body as { error?: ApiError }).error ?? "failed");
      answers.set(path, body);
      return body as T;
    });
    cache.set(path, request);
    request.catch(() => cache.delete(path));
    keepFor(path);
  }
  return request;
}

const seoPath = (url: string) => `/api/seo-preview?url=${encodeURIComponent(url)}`;
const speedPath = (url: string, strategy: Strategy, locale: string) => `/api/pagespeed?${new URLSearchParams({ url, strategy, locale })}`;

export const getSeo = (url: string, fresh = false) => get<SeoData>(seoPath(url), fresh);
export const getPageSpeed = (url: string, strategy: Strategy, locale: string, fresh = false) =>
  get<PageSpeedData>(speedPath(url, strategy, locale), fresh);

export interface Snapshot { seo?: SeoData; mobile?: PageSpeedData; desktop?: PageSpeedData }

/** Answers already received, so another language does not spend the Google quota again. */
export const snapshot = (url: string, locale: string): Snapshot => ({
  seo: answers.get(seoPath(url)) as SeoData | undefined,
  mobile: answers.get(speedPath(url, "mobile", locale)) as PageSpeedData | undefined,
  desktop: answers.get(speedPath(url, "desktop", locale)) as PageSpeedData | undefined,
});

export function restore(url: string, locale: string, saved: Snapshot) {
  const entries: [string, unknown][] = [
    [seoPath(url), saved.seo],
    [speedPath(url, "mobile", locale), saved.mobile],
    [speedPath(url, "desktop", locale), saved.desktop],
  ];
  for (const [path, body] of entries) {
    if (!body) continue;
    answers.set(path, body);
    cache.set(path, Promise.resolve(body));
    keepFor(path);
  }
}
export const errorCode = (error: unknown): ApiError => (error instanceof AuditError ? error.code : "failed");

/** Google sometimes sends the savings in English even when another language is requested. */
export function savings(value: string, lang: string) {
  if (lang !== "pt" || !/^Est\.? savings of /i.test(value)) return value;
  // English text also brings English separators: 1,024.5 becomes 1.024,5.
  return value.replace(/^Est\.? savings of /i, "Economia estimada de ").replace(/[.,](?=\d)/g, (c) => (c === "." ? "," : "."));
}

/** "4.2 s" and "0.36" are written with a comma in Portuguese. */
export const decimal = (value: string, lang: string) => (lang === "pt" ? value.replace(/(\d)\.(\d)/g, "$1,$2") : value);
