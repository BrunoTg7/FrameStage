import { docMetadata } from "@/lib/seo";
import DocPage from "@/components/DocPage";
import { privacy } from "@/lib/pages";

export const metadata = docMetadata("pt", privacy.pt.title, "Como o FrameStage trata dados, cookies e anúncios.", "/privacy", "/pt/privacidade");

export default function Page() {
  return <DocPage doc={privacy.pt} lang="pt" other="/privacy" />;
}
