import RootHtml from "@/components/RootHtml";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootHtml lang="en">{children}</RootHtml>;
}
