import { notFound } from "next/navigation";
import { ToolPage } from "@/components/tools/Pages";
import { docMetadata } from "@/lib/seo";
import { toolPath, tools } from "@/lib/tools/catalog";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return tools.find((t) => t.en.slug === slug);
};

export const dynamicParams = false;
export const generateStaticParams = () => tools.map((t) => ({ slug: t.en.slug }));

export async function generateMetadata(props: Props) {
  const tool = await find(props);
  return tool ? docMetadata("en", tool.en.title, tool.en.short, toolPath(tool, "en"), toolPath(tool, "pt")) : {};
}

export default async function Page(props: Props) {
  const tool = await find(props);
  if (!tool) notFound();
  return <ToolPage tool={tool} lang="en" />;
}
