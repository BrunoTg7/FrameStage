import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { isAdmin } from "@/lib/auth";
import { json, sameOrigin } from "@/lib/http";
import { log } from "@/lib/log";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "video/mp4": "mp4", "video/webm": "webm" };

/** Saves the file into public/ads. Only works where the disk is writable. */
export async function POST(req: Request) {
  if (!sameOrigin(req) || !isAdmin(req)) return json({ error: "Faça login." }, 401);
  if (process.env.VERCEL) return json({ error: "A Vercel não grava arquivos. Coloque o arquivo em public/ads no seu computador e publique de novo." }, 503);
  const upload = (await req.formData().catch(() => null))?.get("file");
  if (!(upload instanceof File) || !TYPES[upload.type] || upload.size > 20 * 1024 * 1024) {
    return json({ error: "Envie JPG, PNG, WebP, GIF, MP4 ou WebM de até 20 MB." }, 400);
  }
  const base = upload.name.replace(/\.[^.]*$/, "").normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-zA-Z0-9-]+/g, "-").slice(0, 40) || "anuncio";
  const name = `${base}-${Date.now().toString(36)}.${TYPES[upload.type]}`;
  const folder = path.join(/* turbopackIgnore: true */ process.cwd(), "public", "ads");
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, name), Buffer.from(await upload.arrayBuffer()));
  log("admin", `arquivo salvo em public/ads/${name}`);
  return json({ media: `/ads/${name}` });
}
