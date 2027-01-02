import { ToolsIndex } from "@/components/tools/Pages";
import { docMetadata } from "@/lib/seo";

export const metadata = docMetadata("pt", "Ferramentas grátis: QR Code, imagens e verificadores", "Ferramentas online grátis: link de WhatsApp, QR Code de Wi-Fi e Pix, compressor de imagens, gerador de ícones, verificador de segurança e links quebrados.", "/tools", "/pt/ferramentas");

export default function Page() {
  return <ToolsIndex lang="pt" />;
}
