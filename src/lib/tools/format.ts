import type { Lang } from "@/lib/i18n";

export const number = (value: number, lang: Lang, digits = 0) =>
  value.toLocaleString(lang === "pt" ? "pt-BR" : "en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Typed digits become an amount, as in a card machine: "123450" → "1.234,50". */
export function amountMask(raw: string) {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "").slice(0, 11);
  return digits ? (Number(digits) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : "";
}
export const amountValue = (masked: string) => Number(masked.replace(/\D/g, "")) / 100;

export function phoneMask(raw: string) {
  const plus = raw.trim().startsWith("+");
  let d = raw.replace(/\D/g, "").slice(0, 15);
  let country = "";
  if (d.startsWith("55") && (plus || d.length > 11) && d.length <= 13) {
    country = "+55 ";
    d = d.slice(2);
  } else if (plus || d.length > 11) return `+${d}`; // another country: left as typed
  if (d.length <= 2) return country + d;
  const head = `${country}(${d.slice(0, 2)}) `;
  const rest = d.slice(2);
  const split = rest.length > 8 ? 5 : 4;
  return rest.length <= split ? head + rest : `${head}${rest.slice(0, split)}-${rest.slice(split)}`;
}

const pattern = (value: string, mask: string) => {
  let out = "";
  let i = 0;
  for (const slot of mask) {
    if (i >= value.length) break;
    out += slot === "#" ? value[i++] : slot;
  }
  return out;
};
export const cpfMask = (raw: string) => pattern(raw.replace(/\D/g, ""), "###.###.###-##");
export const cnpjMask = (raw: string) => pattern(raw.toUpperCase().replace(/[^A-Z0-9]/g, ""), "##.###.###/####-##");
