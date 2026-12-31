/** Server logs: shown in the terminal (npm run dev) and in Vercel's Logs tab. */
export function log(scope: string, message: string) {
  const time = new Date().toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" });
  console.log(`[${time}] [${scope}] ${message.replace(/[\r\n]+/g, " ")}`);
}

/** URL without query string, so tokens never reach the logs. */
export const safeUrl = (url: URL) => url.origin + url.pathname;
