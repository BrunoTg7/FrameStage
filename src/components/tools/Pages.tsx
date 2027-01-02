import AdSense from "@/components/AdSense";
import CarbonAd from "@/components/CarbonAd";
import EthicalAds from "@/components/EthicalAds";
import OwnAd from "@/components/OwnAd";
import SiteHeader from "@/components/SiteHeader";
import type { Lang } from "@/lib/i18n";
import { basePath, groups, showroomTools, toolPath, tools, type Group, type ToolInfo } from "@/lib/tools/catalog";
import ToolView from "./ToolView";

function Grid({ lang, list }: { lang: Lang; list: ToolInfo[] }) {
  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      {list.map((tool) => (
        <a key={tool.id} href={toolPath(tool, lang)} className="rounded-xl border border-white/10 bg-[#0E0E13] p-4 hover:border-cyan-400/50">
          <h3 className="text-sm font-bold">{tool[lang].title}</h3>
          <p className="mt-1 text-xs text-zinc-400">{tool[lang].short}</p>
        </a>
      ))}
    </div>
  );
}

/** No third-party frames here, so AdSense may run on the page (never inside the video dialog). */
export function ToolsIndex({ lang }: { lang: Lang }) {
  const en = lang === "en";
  return (
    <>
    <SiteHeader lang={lang} other={basePath(en ? "pt" : "en")} />
    <main className="mx-auto max-w-3xl px-4 py-2">
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight">{en ? "All free tools" : "Todas as ferramentas grátis"}</h1>
      <p className="mt-2 text-zinc-400">{en ? "No sign-up. Pick one and use it right away." : "Sem cadastro. Escolha uma e use na hora."}</p>
      <EthicalAds keywords="web-development" />
      <CarbonAd lang={lang} />
      <section className="mt-8">
        <h2 className="text-lg font-bold">{en ? "Test your website" : "Testar o seu site"}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {showroomTools.map((tool) => (
            <a key={tool.id} href={tool[lang].href} className="rounded-xl border border-white/10 bg-[#0E0E13] p-4 hover:border-cyan-400/50">
              <h3 className="text-sm font-bold">{tool[lang].title}</h3>
              <p className="mt-1 text-xs text-zinc-400">{tool[lang].short}</p>
            </a>
          ))}
        </div>
      </section>
      {(Object.keys(groups) as Group[]).map((group, i) => (
        <section key={group} className="mt-8">
          <h2 className="text-lg font-bold">{groups[group][lang]}</h2>
          <Grid lang={lang} list={tools.filter((x) => x.group === group)} />
          {i === 1 && <OwnAd place="showroom" index={0} lang={lang} />}
        </section>
      ))}
      <AdSense lang={lang} />
    </main>
    </>
  );
}

export function ToolPage({ tool, lang }: { tool: ToolInfo; lang: Lang }) {
  const en = lang === "en";
  const text = tool[lang];
  return (
    <>
    <SiteHeader lang={lang} other={toolPath(tool, en ? "pt" : "en")} current={tool.id} />
    <main className="mx-auto max-w-3xl px-4 py-2">
      <h1 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">{text.title}</h1>
      <p className="mb-6 mt-2 text-zinc-400">{text.short}</p>
      <ToolView id={tool.id} lang={lang} />
      {/* Kept away from the tool's buttons, to avoid accidental clicks. */}
      <OwnAd place="showroom" index={tools.indexOf(tool)} lang={lang} />
      <section className="mt-8">
        <h2 className="text-lg font-bold">{en ? "What it is for and how to use it" : "Para que serve e como usar"}</h2>
        {text.about.map((p) => <p key={p} className="mt-2 leading-relaxed text-zinc-400">{p}</p>)}
      </section>
      <AdSense lang={lang} />
      <section className="mt-10">
        <h2 className="text-lg font-bold">{en ? "Related tools" : "Outras ferramentas"}</h2>
        <Grid lang={lang} list={[...tools.filter((x) => x.group === tool.group && x.id !== tool.id), ...tools.filter((x) => x.group !== tool.group)].slice(0, 4)} />
      </section>
    </main>
    </>
  );
}
