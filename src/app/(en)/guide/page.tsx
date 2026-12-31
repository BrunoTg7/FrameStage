import { docMetadata } from "@/lib/seo";
import CarbonAd from "@/components/CarbonAd";
import EthicalAds from "@/components/EthicalAds";
import OwnAd from "@/components/OwnAd";
import AdSense from "@/components/AdSense";
import DocPage from "@/components/DocPage";
import { guide } from "@/lib/pages";

export const metadata = docMetadata("en", guide.en.title, "How to test a responsive site: viewports, breakpoints and what to check on each screen.", "/guide", "/pt/guia");

export default function Page() {
  return (
    <DocPage doc={guide.en} lang="en" other="/pt/guia" top={<><EthicalAds keywords="responsive-design|web-development" /><CarbonAd lang="en" /></>}>
      <OwnAd place="guide" lang="en" />
      <AdSense lang="en" />
    </DocPage>
  );
}