"use client";
import { NextIntlClientProvider } from "next-intl";
import en from "../../../messages/en.json";
import pt from "../../../messages/pt.json";
import { tools, type ToolId } from "@/lib/tools/catalog";
import { Domain, Links, Security, Sitemap } from "./CheckTools";
import { Bio, Meta, Privacy } from "./CreateTools";
import { Compress, Convert, Icons, Palette } from "./ImageTools";
import { DownloadGate } from "./gate";
import { Pix, Whatsapp, Wifi } from "./QrTools";
import type { ToolProps } from "./ui";

const views: Record<ToolId, React.ComponentType<ToolProps>> = {
  whatsapp: Whatsapp, wifi: Wifi, pix: Pix,
  compress: Compress, convert: Convert, icons: Icons, palette: Palette,
  meta: Meta, bio: Bio, privacy: Privacy,
  security: Security, links: Links, sitemap: Sitemap, domain: Domain,
};

export default function ToolView({ id, lang }: { id: ToolId } & ToolProps) {
  const View = views[id];
  return (
    <NextIntlClientProvider locale={lang} messages={lang === "pt" ? pt : en} timeZone="America/Sao_Paulo">
      <DownloadGate id={id} title={tools.find((t) => t.id === id)![lang].title}>
        <View lang={lang} />
      </DownloadGate>
    </NextIntlClientProvider>
  );
}
