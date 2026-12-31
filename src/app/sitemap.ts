import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

const pairs = [["/", "/pt"], ["/guide", "/pt/guia"], ["/advertise", "/pt/anuncie"], ["/privacy", "/pt/privacidade"], ["/terms", "/pt/termos"]];

export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (path: string) => new URL(path, SITE_URL).href;
  return pairs.flatMap(([en, pt]) => {
    const alternates = { languages: { en: abs(en), "pt-BR": abs(pt) } };
    return [{ url: abs(en), alternates }, { url: abs(pt), alternates }];
  });
}
