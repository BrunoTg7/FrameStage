export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(data, { status, headers: { "cache-control": "no-store", ...headers } });

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

/** Rejects requests that another website made on the visitor's behalf. */
export const sameOrigin = (req: Request) => (req.headers.get("sec-fetch-site") ?? "same-origin") === "same-origin";
