import RootHtml from "@/components/RootHtml";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("pt");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootHtml lang="pt-BR">{children}</RootHtml>;
}
