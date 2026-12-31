/** Returns the header that stops `host` from framing a page, or null. */
export function framingBlock(headers: Record<string, string | string[] | undefined>, host: string): string | null {
  const csp = [headers["content-security-policy"] ?? []].flat().join(",");
  // Each policy applies on its own. frame-ancestors, when present, overrides X-Frame-Options.
  let hasAncestors = false;
  for (const policy of csp.split(",")) {
    const directive = policy.split(";").map((d) => d.trim()).find((d) => d.toLowerCase().startsWith("frame-ancestors"));
    if (!directive) continue;
    hasAncestors = true;
    const sources = directive.split(/\s+/).slice(1);
    const allowed = sources.some((s) => s === "*" || s === "https:" || (host !== "" && s.replace(/^https?:\/\//, "") === host));
    if (!allowed) return directive.slice(0, 120);
  }
  if (hasAncestors) return null;
  const xfo = [headers["x-frame-options"] ?? []].flat().join(", ");
  return /deny|sameorigin/i.test(xfo) ? `X-Frame-Options: ${xfo}`.slice(0, 120) : null;
}
