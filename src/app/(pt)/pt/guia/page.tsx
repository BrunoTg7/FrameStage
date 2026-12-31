import { docMetadata } from "@/lib/seo";
import CarbonAd from "@/components/CarbonAd";
import EthicalAds from "@/components/EthicalAds";
import OwnAd from "@/components/OwnAd";
import AdSense from "@/components/AdSense";
import DocPage from "@/components/DocPage";
import { guide } from "@/lib/pages";

export const metadata = docMetadata("pt", guide.pt.title, "Como testar um site responsivo: viewport, breakpoints e o que conferir em cada tela.", "/guide", "/pt/guia");

export default function Page() {
  return (
    <DocPage doc={guide.pt} lang="pt" other="/guide" top={<><EthicalAds keywords="responsive-design|web-development" /><CarbonAd lang="pt" /></>}>
      <OwnAd place="guide" lang="pt" />
      <AdSense lang="pt" />
    </DocPage>
  );
}