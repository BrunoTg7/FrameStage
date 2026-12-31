import { docMetadata } from "@/lib/seo";
import DocPage from "@/components/DocPage";
import { privacy } from "@/lib/pages";

export const metadata = docMetadata("en", privacy.en.title, "How FrameStage handles data, cookies and ads.", "/privacy", "/pt/privacidade");

export default function Page() {
  return <DocPage doc={privacy.en} lang="en" other="/pt/privacidade" />;
}
