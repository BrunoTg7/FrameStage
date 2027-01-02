import { ToolsIndex } from "@/components/tools/Pages";
import { docMetadata } from "@/lib/seo";

export const metadata = docMetadata("en", "Free website tools: QR code, images and checkers", "Free online tools: WhatsApp link, Wi-Fi and Pix QR codes, image compressor, icon generator, security and broken link checkers.", "/tools", "/pt/ferramentas");

export default function Page() {
  return <ToolsIndex lang="en" />;
}
