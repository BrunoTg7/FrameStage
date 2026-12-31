import { adminConfigured, checkLogin, COOKIE, MAX_AGE, newSession } from "@/lib/auth";
import { clientIp, json, sameOrigin } from "@/lib/http";
import { log } from "@/lib/log";
import { hit } from "@/lib/ratelimit";

const cookie = (value: string, age: number) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  if (!adminConfigured()) return json({ error: "Defina ADMIN_PASSWORD (mínimo de 12 caracteres)." }, 503);
  if ((await hit(`framestage:login:${clientIp(req)}`, 900)) > 8) return json({ error: "Muitas tentativas. Aguarde 15 minutos." }, 429);
  const body = (await req.json().catch(() => ({}))) as { user?: unknown; password?: unknown };
  if (!checkLogin(String(body.user ?? ""), String(body.password ?? ""))) {
    log("admin", "login recusado");
    return json({ error: "Usuário ou senha incorretos." }, 401);
  }
  log("admin", "login aceito");
  return json({ ok: true }, 200, { "set-cookie": cookie(newSession(), MAX_AGE) });
}

export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  return json({ ok: true }, 200, { "set-cookie": cookie("", 0) });
}
