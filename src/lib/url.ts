const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/;

/** Returns a safe http(s) URL, or null. Adds the protocol when the user omits it. */
export function normalizeUrl(raw: string): string | null {
  let value = raw.trim();
  if (!value || /\s/.test(value)) return null;
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(value)) {
    value = (/^(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(value) ? "http://" : "https://") + value;
  }
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".") && !LOCAL.test(url.hostname)) return null;
    return url.href;
  } catch {
    return null;
  }
}

/** http:// pages (except localhost) are blocked inside an https:// page. */
export function isMixedContent(url: string): boolean {
  if (typeof window === "undefined" || window.location.protocol !== "https:") return false;
  const u = new URL(url);
  return u.protocol === "http:" && !LOCAL.test(u.hostname);
}
