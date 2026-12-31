import { docMetadata } from "@/lib/seo";
import DocPage from "@/components/DocPage";
import { terms } from "@/lib/pages";

export const metadata = docMetadata("en", terms.en.title, "Rules for using the FrameStage responsive testing tool.", "/terms", "/pt/termos");

export default function Page() {
  return <DocPage doc={terms.en} lang="en" other="/pt/termos" />;
}
