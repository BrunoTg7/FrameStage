import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE = "fs_admin";
export const MAX_AGE = 60 * 60 * 8;

const password = () => {
  const value = process.env.ADMIN_PASSWORD ?? "";
  return value.length >= 12 ? value : null;
};
const hash = (v: string) => createHash("sha256").update(v).digest();
const sign = (expires: string, key: string) => createHmac("sha256", hash(`session|${key}`)).update(expires).digest("hex");

const user = () => process.env.ADMIN_USER || "admin";

export const adminConfigured = () => password() !== null;

export function checkLogin(name: string, input: string): boolean {
  const key = password();
  if (key === null) return false;
  const nameOk = timingSafeEqual(hash(name), hash(user()));
  return timingSafeEqual(hash(input), hash(key)) && nameOk;
}

export function newSession(): string {
  const expires = String(Date.now() + MAX_AGE * 1000);
  return `${expires}.${sign(expires, password()!)}`;
}

export function isAdmin(req: Request): boolean {
  const key = password();
  const token = req.headers.get("cookie")?.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`))?.[1];
  if (!key || !token) return false;
  const [expires, mac] = token.split(".");
  if (!mac || Number(expires) < Date.now()) return false;
  return timingSafeEqual(hash(mac), hash(sign(expires, key)));
}
