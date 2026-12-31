import AdvertisePage from "@/components/AdvertisePage";
import { docMetadata } from "@/lib/seo";

export const metadata = docMetadata("pt", "Anuncie no FrameStage", "Anuncie seu produto para desenvolvedores e designers.", "/advertise", "/pt/anuncie");

export default function Page() {
  return <AdvertisePage lang="pt" />;
}
