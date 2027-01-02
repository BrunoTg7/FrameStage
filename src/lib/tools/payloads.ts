/** Text formats behind the QR codes. */

const ascii = (value: string, max: number) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 .\-]/g, "").trim().slice(0, max).trim();

export type PixKind = "cpf" | "cnpj" | "phone" | "email" | "random";

/** The key as the Central Bank expects it, or null when it does not fit the chosen kind. */
export function pixKey(kind: PixKind, raw: string): string | null {
  const value = raw.trim();
  const digits = value.replace(/\D/g, "");
  if (kind === "cpf") return digits.length === 11 ? digits : null;
  if (kind === "cnpj") {
    const id = value.toUpperCase().replace(/[.\-/\s]/g, "");
    return /^[A-Z0-9]{12}\d{2}$/.test(id) ? id : null;
  }
  if (kind === "phone") {
    const full = digits.startsWith("55") && digits.length >= 12 ? digits : `55${digits}`;
    return /^55\d{10,11}$/.test(full) ? `+${full}` : null;
  }
  if (kind === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 77 ? value.toLowerCase() : null;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value) ? value.toLowerCase() : null;
}

/** CRC16-CCITT (0xFFFF, polynomial 0x1021), required at the end of the code. */
export function crc16(text: string): string {
  let crc = 0xffff;
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

const field = (id: string, value: string) => `${id}${String(value.length).padStart(2, "0")}${value}`;

/** "Pix Copia e Cola" text (static BR Code). */
export function pixCode(o: { key: string; name: string; city: string; amount?: number; txid?: string }): string {
  const name = ascii(o.name, 25);
  const city = ascii(o.city, 15);
  if (!name || !city) return "";
  const txid = (o.txid ?? "").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
  const body =
    field("00", "01") +
    field("26", field("00", "br.gov.bcb.pix") + field("01", o.key)) +
    field("52", "0000") +
    field("53", "986") +
    (o.amount && o.amount > 0 ? field("54", o.amount.toFixed(2)) : "") +
    field("58", "BR") +
    field("59", name) +
    field("60", city) +
    field("62", field("05", txid)) +
    "6304";
  return body + crc16(body);
}

export function wifiText(o: { ssid: string; password: string; security: "WPA" | "WEP" | "nopass"; hidden: boolean }): string {
  const esc = (v: string) => v.replace(/([\\;,:"])/g, "\\$1");
  return `WIFI:T:${o.security};S:${esc(o.ssid)};${o.security === "nopass" ? "" : `P:${esc(o.password)};`}${o.hidden ? "H:true;" : ""};`;
}

export function whatsappLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return "";
  // A number typed with "+" already has its country code.
  const full = !phone.trim().startsWith("+") && digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${full}${message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ""}`;
}
