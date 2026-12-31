import { clientIp, json, sameOrigin } from "@/lib/http";
import { hit } from "@/lib/ratelimit";
import { log } from "@/lib/log";
import { addLead, canWrite } from "@/lib/store";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "forbidden" }, 403);
  if (!canWrite) return json({ error: "unavailable" }, 503);
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const field = (name: string, max: number) => String(body[name] ?? "").trim().slice(0, max);
  if (field("website", 200)) return json({ ok: true }); // honeypot: only bots fill it
  const lead = { name: field("name", 80), email: field("email", 120), company: field("company", 100), message: field("message", 1500) };
  if (!lead.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) || lead.message.length < 10) return json({ error: "invalid" }, 400);
  try {
    if ((await hit(`framestage:contact:${clientIp(req)}`, 3600)) > 5) return json({ error: "limit" }, 429);
    await addLead({ id: crypto.randomUUID(), date: new Date().toISOString(), ...lead });
    log("contato", "novo pedido de anúncio recebido");
    return json({ ok: true });
  } catch (error) {
    console.error("contact", error);
    return json({ error: "failed" }, 500);
  }
}
