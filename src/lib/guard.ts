import { lookup } from "node:dns/promises";
import { createServer, request, type Server } from "node:http";
import { BlockList, connect, isIP } from "node:net";

const blocked4 = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked4.addSubnet(net, bits, "ipv4");

const global6 = new BlockList();
global6.addSubnet("2000::", 3, "ipv6");
const special6 = new BlockList();
special6.addSubnet("2001::", 32, "ipv6"); // Teredo
special6.addSubnet("2001:db8::", 32, "ipv6");
special6.addSubnet("2002::", 16, "ipv6"); // 6to4

export function isPublicIp(ip: string): boolean {
  const family = isIP(ip);
  if (family === 4) return !blocked4.check(ip, "ipv4");
  if (family === 6) return global6.check(ip, "ipv6") && !special6.check(ip, "ipv6");
  return false;
}

/** Resolves a host and returns one address only if every address is public. */
export async function resolvePublic(hostname: string, port: number): Promise<string> {
  if (port !== 80 && port !== 443) throw new Error("blocked port");
  const host = hostname.replace(/^\[|\]$/g, "");
  const found = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (!found.length || !found.every((a) => isPublicIp(a.address))) throw new Error("blocked address");
  return found[0].address;
}

/**
 * Local proxy that all browser traffic goes through. It connects to the exact IP it
 * validated, so redirects, subresources and DNS rebinding cannot reach internal hosts.
 */
export async function startGuardProxy(): Promise<{ url: string; close: () => void }> {
  const server: Server = createServer(async (req, res) => {
    try {
      const target = new URL(req.url ?? "");
      if (target.protocol !== "http:") throw new Error("blocked protocol");
      const port = Number(target.port || 80);
      const ip = await resolvePublic(target.hostname, port);
      const upstream = request({ host: ip, port, method: req.method, path: target.pathname + target.search, headers: req.headers }, (up) => {
        res.writeHead(up.statusCode ?? 502, up.headers);
        up.pipe(res);
      });
      upstream.on("error", () => res.destroy());
      req.pipe(upstream);
    } catch {
      res.writeHead(403).end();
    }
  });
  server.on("connect", async (req, client, head) => {
    client.on("error", () => {});
    try {
      const target = new URL(`http://${req.url}`);
      const port = Number(target.port || 80);
      const ip = await resolvePublic(target.hostname, port);
      const upstream = connect(port, ip, () => {
        client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
        upstream.write(head);
        upstream.pipe(client);
        client.pipe(upstream);
      });
      upstream.on("error", () => client.destroy());
      client.on("close", () => upstream.destroy());
    } catch {
      client.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    }
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address() as { port: number };
  return {
    url: `http://127.0.0.1:${address.port}`,
    close: () => { server.closeAllConnections(); server.close(); },
  };
}
