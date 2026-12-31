import { docMetadata } from "@/lib/seo";
import DocPage from "@/components/DocPage";
import { terms } from "@/lib/pages";

export const metadata = docMetadata("pt", terms.pt.title, "Regras de uso da ferramenta de teste responsivo FrameStage.", "/terms", "/pt/termos");

export default function Page() {
  return <DocPage doc={terms.pt} lang="pt" other="/terms" />;
}
