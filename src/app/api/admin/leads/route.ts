import { isAdmin } from "@/lib/auth";
import { json, sameOrigin } from "@/lib/http";
import { readLeads, removeLead } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!sameOrigin(req) || !isAdmin(req)) return json({ error: "Faça login." }, 401);
  return json({ leads: await readLeads() });
}

export async function DELETE(req: Request) {
  if (!sameOrigin(req) || !isAdmin(req)) return json({ error: "Faça login." }, 401);
  await removeLead(new URL(req.url).searchParams.get("id") ?? "");
  return json({ leads: await readLeads() });
}
