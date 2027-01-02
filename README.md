# FrameStage — 3D Responsive Showroom

🌐 **Ao vivo:** https://framestage-inky.vercel.app

## Rodar
    npm install
    npm run dev      # http://localhost:3000  (português em /pt)

## Publicar na Vercel
Suba a pasta para um repositório e importe na Vercel, ou rode `npx vercel` dentro dela.
Defina `NEXT_PUBLIC_SITE_URL` com o seu domínio (usado em canonical, hreflang e Open Graph).

## Indexação
1. Defina `NEXT_PUBLIC_SITE_URL` e publique.
2. No Google Search Console, adicione o site, verifique e envie `/sitemap.xml`.
3. Repita no Bing Webmaster Tools.

## Contador de visitas
Na Vercel, adicione um banco Redis (Upstash) pelo Marketplace, conecte ao projeto e publique de novo.
Sem essas variáveis o contador fica escondido. Conta uma visita por IP por dia e ignora os robôs mais comuns.

## Monetização
Variáveis em `.env.example`. Configure na Vercel e publique de novo.

- **AdSense:** aparece só em `/guide` e `/pt/guia`. O Google proíbe anúncios em páginas que exibem
  sites de terceiros em frames, então não o coloque no showroom. Deixe os anúncios automáticos
  restritos às páginas de guia. O `/ads.txt` é gerado a partir do seu ID.
- **Europa, Reino Unido e Suíça:** anúncios personalizados exigem uma CMP certificada pelo Google.
  Ative a mensagem em "Privacidade e mensagens" no AdSense.
- **Anúncios próprios:** cadastrados em `/admin` (veja abaixo).
- **Patrocínio/afiliado:** banner opcional no topo do showroom. Defina `NEXT_PUBLIC_SPONSOR_NAME`,
  `NEXT_PUBLIC_SPONSOR_URL` (https) e `NEXT_PUBLIC_SPONSOR_IMAGE` (imagem em `public/ads` ou https).
  Sem as três variáveis o banner fica oculto. O link sai com `rel="sponsored"`, como o Google
  exige para links pagos ou de afiliados.
- **Google Analytics 4:** defina `NEXT_PUBLIC_GA4_ID` (`G-XXXXXXXXXX`). Journey, Mediavine e Ezoic
  leem o tráfego do GA4 — instale antes de aplicar em qualquer rede gerenciada. O script roda em
  todas as páginas e a política de privacidade já menciona a medição.
- **Carbon Ads** (por convite, ~10 mil pageviews/mês): defina `NEXT_PUBLIC_CARBON_SERVE` e
  `NEXT_PUBLIC_CARBON_PLACEMENT` (códigos do painel de publisher). O unit aparece no topo da home
  (`/` e `/pt`) e acima do conteúdo de `/guide` e `/pt/guia`. Regras da placement policy oficial:
  **acima da dobra** no desktop (1366×768) e a até 3 alturas de tela no mobile (ou desligado no
  mobile); **uma unidade por página**; **nenhuma outra rede de anúncios no site inteiro**;
  promoções próprias só como **logo ou link de texto** — ao ativar o Carbon, desligue o AdSense,
  os banners de imagem do `/admin` e o banner `SPONSOR` (deixe as variáveis vazias); 14 dias sem
  impressões pausa o unit; CTR-alvo de 0,07%. CPM típico de US$ 1,20–2,30, resposta em ~7 dias.
- **EthicalAds** (por convite, 50 mil pageviews/mês): defina `NEXT_PUBLIC_ETHICALADS_PUBLISHER`.
  O unit aparece no topo da home (`/` e `/pt`) e acima do conteúdo de `/guide` e `/pt/guia`.
  Regras: **único anúncio da página**,
  **acima da dobra** no desktop e no mobile (pode desligar no mobile), fora do fluxo de leitura
  (acima, ao lado ou abaixo do conteúdo, nunca no meio). Promoções próprias em qualquer formato
  são permitidas (banner `SPONSOR` e `/admin` podem continuar). Sem tracking e sem cookie banner;
  repasse de 70% publicado. Outras redes só como *fallback*, nunca na mesma página.
- **Regra de ouro:** uma rede de anúncios por página — Carbon, EthicalAds e AdSense são
  incompatíveis entre si. As duas redes já estão na home e no guia (só uma fica visível por vez,
  via env). Para levá-las a outra página, importe `CarbonAd` / `EthicalAds` no componente —
  sempre acima da dobra. Evite `/privacy`, `/terms` e `/advertise`: conteúdo raso arrisca a
  revisão do site.

### Links de afiliados
Hostinger, Namecheap, Porkbun e DigitalOcean têm programas de afiliados (procure "affiliates" no
rodapé de cada site); Cloudflare não tem programa tradicional. Depois de aprovado:
1. Banner único no topo do showroom: variáveis `SPONSOR_*` (acima).
2. Banners entre os palcos e no guia: cadastre em `/admin` com o seu link de afiliado, ou solte a
   imagem em `public/ads` com um `.txt` do mesmo nome contendo o link.
3. Mantenha o rótulo de patrocínio visível e o `rel="sponsored"` (já aplicado nos dois casos).

Uma venda de hospedagem por afiliado costuma pagar mais que milhares de cliques de AdSense;
priorize esses links enquanto o tráfego cresce.

Os textos de privacidade e termos são um modelo inicial; peça revisão a um advogado.

## Limites conhecidos
- Sites com `X-Frame-Options` ou `frame-ancestors` não aparecem. O navegador não informa isso à página,
  por isso o aviso é exibido junto de cada aparelho.
- O iframe reproduz o tamanho do viewport, não o user agent, o toque ou a densidade de pixels.
- Publicado em HTTPS, endereços `http://` são bloqueados; `localhost` depende do navegador.

## Proteção contra cópia
- Mantenha o repositório **privado** e use verificação em duas etapas no GitHub e na Vercel.
- Nunca coloque chaves em variáveis `NEXT_PUBLIC_*`: elas vão para o navegador.
- Preencha seu nome em `LICENSE`.
- HTML, CSS, imagens e JavaScript entregues ao navegador sempre podem ser copiados; a proteção aí é jurídica.

## Modo captura
Entra sozinho quando o site bloqueia iframe: `/api/screenshot` abre o site com Chromium no servidor e devolve uma imagem.
- Limites: 100 capturas por IP por hora e 1000 por dia no total (`src/lib/ratelimit.ts`).
  Configure o Redis para que valham em todas as instâncias; sem ele o limite é fraco.
- Só endereços públicos nas portas 80 e 443. Não funciona com localhost.
- Rodando no seu computador (Windows ou Mac), defina `CHROME_PATH` com o caminho do Chrome.
- Uso com anúncios ou patrocínio exige o plano Pro da Vercel: o Hobby é só para uso não comercial.

## Anúncios próprios e painel (sem banco e sem Blob)
1. Crie o arquivo `.env.local` com `ADMIN_USER` e `ADMIN_PASSWORD` (mínimo de 12 caracteres).
2. Rode `npm run dev`, abra `http://localhost:3000/admin`, envie o arquivo e salve o anúncio.
   O arquivo vai para `public/ads` e a lista para `data/ads.json`.
3. Publique de novo (envie essas duas pastas junto). Na Vercel o painel é somente leitura.
4. O formulário de anúncio só grava na Vercel se houver Redis (opcional). Sem ele, o visitante
   usa o e-mail ou o WhatsApp mostrados na página.

## Logs
As linhas `[check]`, `[captura]`, `[anuncios]`, `[admin]` e `[contato]` aparecem no terminal
e na aba Logs da Vercel. No navegador, procure por `[FrameStage]` no console.

## Pasta de anúncios
Qualquer foto ou vídeo em `public/ads` aparece na página principal, sem cadastro.
Para definir o link, crie um `.txt` com o mesmo nome. Para datas, peso ou pausa, cadastre em `/admin`.

## Ferramentas: SEO & OG, Performance e Exportar PNG

- Cada ferramenta (SEO, Performance, Exportar PNG) pede o próprio vídeo. Trocar de site ou fechar a página pede de novo.
- Os vídeos são sorteados entre os seus anúncios (`public/ads`) e tocam em sequência até completar o tempo mínimo e a quantidade de `NEXT_PUBLIC_REWARD_VIDEOS`.
- O relatório em PDF reúne SEO e Performance, então pede o vídeo das duas.
- Anúncios seus aparecem nas telas de SEO e Performance. Não coloque AdSense nelas.
- É possível pular o desbloqueio com as ferramentas de desenvolvedor do navegador.
- `PAGESPEED_API_KEY` é recomendada para a auditoria de performance.
- Não use tag de anúncio do Google em `NEXT_PUBLIC_REWARDED_VIDEO_TAG_URL`: o Google proíbe anúncios em páginas que exibem sites de terceiros em frame.
- Carbon Ads ou EthicalAds ativos escondem os outros anúncios (regra dessas redes).

## Formulário "Anuncie"

Com `NEXT_PUBLIC_WHATSAPP` (só números, com 55 e DDD), o botão abre o seu WhatsApp com a mensagem pronta. Sem ele, usa `NEXT_PUBLIC_CONTACT_EMAIL`.

## Ferramentas grátis (`/pt/ferramentas` e `/tools`)

14 ferramentas, sem cadastro. Nas que têm download, baixar pede um vídeo antes. O AdSense fica na página, nunca dentro do modal do vídeo. Textos e endereços em `src/lib/tools/catalog.ts`.

- No navegador: WhatsApp, Wi-Fi e Pix (QR), compressor, conversor, ícones, paleta, meta tags, link na bio, política de privacidade.
- No servidor (`/api/tools`): segurança, links quebrados, sitemap/robots e validade do domínio, com proteção contra endereços internos e limite por visitante (vale de verdade só com Redis).
- AdSense só aparece com `NEXT_PUBLIC_ADSENSE_CLIENT` e `NEXT_PUBLIC_ADSENSE_SLOT`, depois do consentimento. Não coloque AdSense no showroom nem no modal de vídeo.
