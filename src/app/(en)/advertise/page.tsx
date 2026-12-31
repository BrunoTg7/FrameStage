import AdvertisePage from "@/components/AdvertisePage";
import { docMetadata } from "@/lib/seo";

export const metadata = docMetadata("en", "Advertise on FrameStage", "Advertise your product to web developers and designers.", "/advertise", "/pt/anuncie");

export default function Page() {
  return <AdvertisePage lang="en" />;
}
