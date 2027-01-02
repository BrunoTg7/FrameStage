import type { Doc } from "@/lib/pages";

import SiteHeader from "./SiteHeader";

const slugify = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const linkify = (text: string) =>
  text.split(/(https:\/\/[^\s]+[^\s.,])/).map((part, i) =>
    part.startsWith("https://") ? <a key={i} href={part} className="break-all text-cyan-300 underline" rel="noopener noreferrer">{part}</a> : part,
  );

export default function DocPage({ doc, lang, other, top, children }: { doc: Doc; lang: "en" | "pt"; other: string; top?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <>
    <SiteHeader lang={lang} other={other} />
    <main className="mx-auto max-w-2xl px-4 py-4">
      <h1 className="mt-8 text-3xl font-extrabold tracking-tight">{doc.title}</h1>
      {doc.updated && <p className="mt-2 text-xs text-zinc-500">{doc.updated}</p>}
      {top}
      {doc.sections.map(([heading, ...paragraphs]) => (
        <section key={heading} id={slugify(heading)} className="mt-8 scroll-mt-28">
          <h2 className="text-lg font-bold">{heading}</h2>
          {paragraphs.map((p) => <p key={p} className="mt-2 leading-relaxed text-zinc-400">{linkify(p)}</p>)}
        </section>
      ))}
      {children}
    </main>
    </>
  );
}
