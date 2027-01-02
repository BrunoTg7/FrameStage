import { EMAIL, OWNER } from "./site";

export type Section = [heading: string, ...paragraphs: string[]];
export interface Doc { title: string; updated?: string; sections: Section[] }

const who = (fallback: string) => OWNER || fallback;
const mail = (fallback: string) => EMAIL || fallback;

export const privacy: Record<"en" | "pt", Doc> = {
  pt: {
    title: "Política de Privacidade",
    updated: "Atualizada em 31 de dezembro de 2026",
    sections: [
      ["Quem é o responsável", `O FrameStage é operado por ${who("[NOME DO RESPONSÁVEL]")}. Contato: ${mail("[E-MAIL DE CONTATO]")}.`],
      ["O que fica no seu navegador", "Ao trocar de idioma, o que você digitou e as imagens escolhidas ficam guardados no navegador por alguns instantes, só para aparecerem na outra versão. Os últimos 5 endereços testados e sua escolha sobre anúncios ficam no armazenamento local do navegador. Você pode apagá-los limpando os dados do site."],
      ["Modo captura", "Se o site não puder ser exibido em frame, ou se você pedir uma captura, o endereço é enviado ao nosso servidor, que abre o site e devolve uma imagem. Não guardamos a imagem. Para limitar abusos, contamos pedidos com um código derivado do IP, apagado em até 1 hora."],
      ["Ferramentas de SEO e Performance", "Para gerar a prévia, o nosso servidor abre o endereço informado. Na auditoria de performance, o endereço é enviado à API Google PageSpeed Insights. Imagens da prévia são carregadas direto do site analisado. O desbloqueio das ferramentas vale só enquanto a página está aberta e não é salvo."],
      ["Formulário de anúncio", "Ao enviar, o formulário pode abrir o WhatsApp ou o seu app de e-mail com a mensagem pronta; a entrega segue a política desses serviços. Se você nos escrever, guardamos nome, e-mail, empresa e mensagem para responder à proposta. Peça a exclusão a qualquer momento pelo contato acima. Para evitar abusos, o IP é usado por até 1 hora para limitar envios."],
      ["Contador de visitas", "Para contar visitas sem repetir a mesma pessoa no dia, o servidor gera um código irreversível a partir do IP e da data. O código é apagado em 24 horas; só o total é mantido."],
      ["Ferramentas grátis", "Os geradores e as ferramentas de imagem funcionam no seu navegador: o que você digita e os arquivos que escolhe não são enviados ao nosso servidor. Nos verificadores (segurança, links, sitemap e domínio), o endereço informado é enviado ao nosso servidor, que acessa o site e, na consulta de domínio, o registro oficial (RDAP)."],
      ["Endereços testados", "Para avisar quando um site público bloqueia frames, nosso servidor consulta os cabeçalhos dele e registra o endereço, sem os parâmetros, nos logs. A URL testada aparece no endereço da página para permitir o compartilhamento. Ao abrir ou compartilhar esse link, ela pode constar nos registros do provedor de hospedagem, junto com IP, data e tipo de navegador. Não teste links que contenham senhas, tokens ou dados pessoais."],
      ["Sites exibidos nos aparelhos", "Os sites testados são carregados diretamente pelo seu navegador e podem usar cookies e coletar dados conforme as políticas deles."],
      ["Anúncios e cookies", "Nas páginas com anúncios do Google AdSense, o script só é carregado se você aceitar. Fornecedores terceirizados, inclusive o Google, usam cookies para veicular anúncios com base em visitas anteriores a este e a outros sites. Você pode desativar a publicidade personalizada em https://myadcenter.google.com e ver como o Google usa dados em https://policies.google.com/technologies/partner-sites.", "Você pode mudar sua escolha a qualquer momento no fim das páginas com anúncios."],
      ["Medição de audiência", "Quando o Google Analytics está ativo, usamos cookies para contar visitas e entender quais páginas são mais úteis. Os dados são agregados e servem para melhorar o serviço. Você pode impedir a coleta nas configurações do navegador ou com extensões de privacidade."],
      ["Por que tratamos esses dados", "Para o funcionamento e a segurança do serviço e, no caso dos anúncios, com base no seu consentimento."],
      ["Seus direitos (LGPD e GDPR)", "Você pode pedir confirmação, acesso, correção ou exclusão dos seus dados, e revogar o consentimento, pelo contato acima. Também pode reclamar à autoridade de proteção de dados (no Brasil, a ANPD)."],
      ["Mudanças", "Alterações nesta política são publicadas nesta página, com nova data."],
    ],
  },
  en: {
    title: "Privacy Policy",
    updated: "Last updated December 31, 2026",
    sections: [
      ["Who is responsible", `FrameStage is operated by ${who("[OWNER NAME]")}. Contact: ${mail("[CONTACT EMAIL]")}.`],
      ["What stays in your browser", "When you switch language, what you typed and the images you chose are kept in the browser for a few moments, only so they show up in the other version. Your last 5 tested addresses and your ad choice are kept in local storage. Clear the site data to delete them."],
      ["Screenshot mode", "If the site cannot be shown in a frame, or if you request a screenshot, the address is sent to our server, which opens the site and returns an image. We do not store the image. To limit abuse, we count requests with a code derived from the IP address, deleted within 1 hour."],
      ["SEO and performance tools", "To build the preview, our server opens the address you provide. For the performance audit, the address is sent to the Google PageSpeed Insights API. Preview images load directly from the analyzed site. The unlock of the tools lasts only while the page is open and is not saved."],
      ["Free tools", "Generators and image tools run in your browser: what you type and the files you choose are not sent to our server. For the checkers (security, links, sitemap and domain), the address you enter is sent to our server, which visits the site and, for domain lookups, the official registry (RDAP)."],
      ["Advertising form", "When you send it, the form may open WhatsApp or your email app with the message ready; delivery follows those services' policies. If you write to us, we keep your name, email, company and message to answer your proposal. Ask us to delete them at any time. To prevent abuse, your IP address is used for up to 1 hour to limit submissions."],
      ["Visit counter", "To count visits without repeating the same person in a day, the server creates a one-way code from the IP address and date. The code is deleted after 24 hours; only the total is kept."],
      ["Tested addresses", "To warn you when a public site blocks frames, our server reads its headers and records the address, without query parameters, in its logs. The tested URL appears in the page address so you can share it. When that link is opened or shared, it may show up in our hosting provider's logs, along with IP address, date and browser type. Do not test links containing passwords, tokens or personal data."],
      ["Sites shown in the devices", "Tested sites are loaded directly by your browser and may set cookies and collect data under their own policies."],
      ["Ads and cookies", "On pages with Google AdSense ads, the script loads only if you accept. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this and other websites. You can turn off personalized advertising at https://myadcenter.google.com and see how Google uses data at https://policies.google.com/technologies/partner-sites.", "You can change your choice at any time at the bottom of pages with ads."],
      ["Audience measurement", "When Google Analytics is enabled, we use cookies to count visits and understand which pages are most useful. The data is aggregated and used to improve the service. You can block collection in your browser settings or with privacy extensions."],
      ["Why we process this data", "To run and protect the service and, for ads, based on your consent."],
      ["Your rights (LGPD and GDPR)", "You may ask for confirmation, access, correction or deletion of your data, and withdraw consent, through the contact above. You may also complain to your data protection authority (in Brazil, the ANPD)."],
      ["Changes", "Updates are published on this page with a new date."],
    ],
  },
};

export const terms: Record<"en" | "pt", Doc> = {
  pt: {
    title: "Termos de Uso",
    updated: "Atualizados em 31 de dezembro de 2026",
    sections: [
      ["O serviço", `O FrameStage, operado por ${who("[NOME DO RESPONSÁVEL]")}, exibe sites em tamanhos de tela simulados. Ao usá-lo, você concorda com estes termos.`],
      ["Uso permitido", "Teste apenas conteúdo que você tem direito de acessar. Não use o serviço para fins ilegais, para enganar terceiros, contornar proteções de sites ou sobrecarregar a plataforma."],
      ["Propriedade intelectual", "O código, o design, os textos e a marca FrameStage são protegidos. Não é permitido copiar, espelhar, redistribuir ou revender o serviço sem autorização por escrito."],
      ["Sites de terceiros", "O conteúdo exibido pertence aos respectivos donos. Não controlamos nem endossamos esse conteúdo, e marcas citadas pertencem aos seus titulares, sem vínculo com o FrameStage."],
      ["Precisão", "A simulação reproduz o tamanho do viewport, não o hardware, o navegador ou o toque do aparelho. Valide seu site em dispositivos reais antes de decisões importantes."],
      ["Garantias e responsabilidade", "O serviço é oferecido como está, sem garantia de disponibilidade ou resultado. Na medida permitida pela lei, não respondemos por perdas indiretas. Nada aqui limita direitos previstos no Código de Defesa do Consumidor."],
      ["Publicidade", "Podemos exibir anúncios e patrocínios, identificados como publicidade."],
      ["Mudanças e lei aplicável", `Estes termos podem ser atualizados nesta página. Aplica-se a lei brasileira. Contato: ${mail("[E-MAIL DE CONTATO]")}.`],
    ],
  },
  en: {
    title: "Terms of Use",
    updated: "Last updated December 31, 2026",
    sections: [
      ["The service", `FrameStage, operated by ${who("[OWNER NAME]")}, displays websites at simulated screen sizes. By using it, you agree to these terms.`],
      ["Acceptable use", "Only test content you are allowed to access. Do not use the service for unlawful purposes, to deceive others, to bypass site protections or to overload the platform."],
      ["Intellectual property", "The code, design, text and FrameStage brand are protected. You may not copy, mirror, redistribute or resell the service without written permission."],
      ["Third-party sites", "Displayed content belongs to its owners. We do not control or endorse it, and product names belong to their holders, with no affiliation with FrameStage."],
      ["Accuracy", "The simulation reproduces viewport size, not the device hardware, browser or touch input. Verify on real devices before important decisions."],
      ["Warranty and liability", "The service is provided as is, with no guarantee of availability or results. To the extent the law allows, we are not liable for indirect losses. Nothing here limits your statutory consumer rights."],
      ["Advertising", "We may show ads and sponsorships, labeled as advertising."],
      ["Changes and governing law", `These terms may be updated on this page. Brazilian law applies. Contact: ${mail("[CONTACT EMAIL]")}.`],
    ],
  },
};

export const guide: Record<"en" | "pt", Doc> = {
  pt: {
    title: "Como testar um site responsivo no celular, tablet e PC",
    sections: [
      ["Viewport não é resolução física", "O CSS trabalha com pixels CSS. Um celular pode ter mais de mil pixels físicos de largura e ainda assim se apresentar ao site com cerca de 400. É esse número que as media queries enxergam, e é ele que o FrameStage reproduz.", "Confira também se a página tem a meta tag viewport com width=device-width. Sem ela, navegadores móveis desenham o site como se a tela fosse larga e depois encolhem tudo."],
      ["Escolha breakpoints pelo conteúdo", "Em vez de criar uma regra para cada aparelho, alargue e estreite o layout e adicione um breakpoint onde ele quebrar. Assim o site continua funcionando em telas que ainda não existem."],
      ["O que olhar em telas largas", "Em ultrawide, o problema comum são linhas de texto longas demais. Limite a largura da coluna de leitura, por exemplo com max-width em unidades ch, e verifique se imagens de fundo não ficam cortadas ou borradas."],
      ["Tablets e telas em pé", "Teste retrato e paisagem. Menus que dependem de passar o mouse precisam funcionar com toque, e um monitor girado mostra rapidamente seções presas à altura da janela."],
      ["O que olhar no celular", "Procure rolagem horizontal, botões muito próximos, campos de formulário com texto pequeno e elementos fixos que cobrem o conteúdo quando o teclado abre."],
      ["Como testar seu site no celular, passo a passo", "Publique o site ou ligue o servidor local, cole o endereço no FrameStage e role até os smartphones. Percorra a página inteira, abra o menu, preencha um formulário e gire o aparelho."],
      ["Tamanhos de tela para usar como referência", "Um ponto de partida comum é considerar até 640 px para celulares, de 641 a 1024 px para tablets e acima disso para desktop. São faixas orientativas: ajuste conforme o seu conteúdo."],
      ["Como resolver rolagem horizontal", "Quase sempre há um elemento mais largo que a tela. Use max-width: 100% em imagens e vídeos, evite larguras fixas em pixels e coloque tabelas grandes em um contêiner com overflow-x: auto."],
      ["Mobile-first ou desktop-first", "Escreva o CSS base para a menor tela e adicione media queries conforme a tela cresce. Começar pelo celular obriga a priorizar o que importa e costuma resultar em página mais leve e rápida. O caminho inverso também funciona, mas é mais fácil remover excesso numa tela grande do que inventar um layout que não foi pensado para a pequena."],
      ["Breakpoints comuns e seus limites", "640, 768, 1024 e 1280 pixels são pontos de referência frequentes, mas são consequência do conteúdo, não regra. Se um parágrafo fica difícil de ler em 900 pixels, o breakpoint está em 900, não em 1024. Alargue e estreite a janela continuamente e acrescente uma regra onde o layout quebrar."],
      ["Alvos de toque e espaçamento", "Em telas de toque, o dedo é muito menos preciso que o mouse. Mire em elementos interativos de pelo menos 44×44 pixels CSS (recomendação da Apple) ou 48×48 (Android), com espaço entre eles para um toque não acertar dois links. Coloque as ações principais ao alcance do polegar, na metade de baixo da tela."],
      ["Imagens responsivas sem quebrar o layout", "Use max-width: 100% em imagens e vídeos como regra base e nunca uma largura maior que o contêiner. Para fotos, sirva versões menores em telas menores com srcset e sizes, ou o elemento picture quando o recorte muda entre telas. A propriedade aspect-ratio reserva espaço e evita que a página salte enquanto a imagem carrega."],
      ["Cabeçalhos fixos, teclado e 100vh", "Um cabeçalho fixo come o viewport em telas pequenas: garanta que âncoras não fiquem escondidas atrás dele (scroll-margin-top ajuda). O teclado aberto pode cobrir campos de formulário, teste preencher formulários no celular. E 100vh é armadilha nos navegadores móveis, que mostram e escondem as próprias barras: prefira dvh ou svh em seções de altura total."],
      ["O que a emulação de aparelho não reproduz", "O modo dispositivo do navegador redimensiona o viewport, mas mantém o motor desktop, o mouse e a densidade de pixels. O site pode parecer perfeito na emulação e falhar no celular real: fontes diferentes, processador mais lento, toque em vez de hover. Use a simulação para pegar erros de layout e faça a validação final no aparelho."],
      ["Velocidade da página no celular", "Redes móveis são mais lentas e processadores mais fracos. Comprima imagens (WebP ou AVIF), adie scripts que bloqueiam a renderização e meça com Lighthouse ou PageSpeed Insights no modo mobile. Core Web Vitals, carregamento, interatividade e estabilidade visual, também são fator de ranqueamento na busca."],
      ["Antes de publicar", "A simulação pega a maioria dos erros de layout, mas o teste final deve ser em aparelhos reais, em especial no Safari do iPhone e no Chrome do Android."],
    ],
  },
  en: {
    title: "How to test a responsive website on mobile, tablet and desktop",
    sections: [
      ["Viewport is not physical resolution", "CSS works in CSS pixels. A phone may be over a thousand physical pixels wide and still present itself to a site as about 400. That is the number media queries see, and the one FrameStage reproduces.", "Also check that your page has a viewport meta tag with width=device-width. Without it, mobile browsers lay the site out as if the screen were wide and then shrink it."],
      ["Let content pick your breakpoints", "Instead of one rule per device, widen and narrow the layout and add a breakpoint where it breaks. Your site then keeps working on screens that do not exist yet."],
      ["What to check on wide screens", "On ultrawide, the usual problem is text lines that are too long. Cap the reading column, for example with max-width in ch units, and check that background images are not cropped or blurry."],
      ["Tablets and upright screens", "Test portrait and landscape. Hover menus must work by touch, and a rotated monitor quickly exposes sections tied to window height."],
      ["What to check on phones", "Look for horizontal scrolling, buttons that are too close, form fields with tiny text and fixed elements that cover content when the keyboard opens."],
      ["How to test your site on mobile, step by step", "Deploy the site or start your local server, paste the address into FrameStage and scroll to the smartphones. Go through the whole page, open the menu, fill in a form and rotate the device."],
      ["Screen sizes to use as a reference", "A common starting point is up to 640 px for phones, 641 to 1024 px for tablets and anything above for desktop. These ranges are a guide: adjust them to your content."],
      ["How to fix horizontal scrolling", "There is almost always an element wider than the screen. Use max-width: 100% on images and video, avoid fixed pixel widths and put large tables in a container with overflow-x: auto."],
      ["Mobile-first or desktop-first", "Write the base CSS for the smallest screen and add media queries as the screen grows. Starting from the phone forces you to prioritize what matters and usually produces a lighter, faster page. The reverse works too, but it is easier to remove excess on a large screen than to invent a layout that was never planned for a small one."],
      ["Common breakpoints and their limits", "640, 768, 1024 and 1280 pixels are frequent reference points, but they are a consequence of content, not a rule. If a paragraph becomes hard to read at 900 pixels, the breakpoint is at 900, not at 1024. Widen and narrow the window continuously and add a rule where the layout breaks."],
      ["Touch targets and spacing", "On touch screens the finger is far less precise than the mouse. Aim for interactive elements of at least 44×44 CSS pixels (Apple's recommendation) or 48×48 (Android's), with space between them so one tap does not hit two links. Put primary actions within thumb reach, in the lower half of the screen."],
      ["Responsive images without breaking the layout", "Set max-width: 100% on images and videos as a base rule and never use a width larger than the container. For photos, serve smaller versions on smaller screens with srcset and sizes, or use the picture element when the crop changes between screens. The aspect-ratio property reserves space and stops the page from jumping while images load."],
      ["Fixed headers, keyboards and 100vh", "A fixed header eats viewport on small screens: make sure anchors do not land hidden behind it (scroll-margin-top helps). An open keyboard can cover form fields, test filling forms on mobile. And 100vh is a trap on mobile browsers that show and hide their own bars: prefer dvh or svh for full-height sections."],
      ["What device emulation does not reproduce", "Browser device mode resizes the viewport but keeps the desktop engine, the mouse and the pixel density. A site can look perfect in emulation and fail on a real phone: different fonts, a slower processor, touch instead of hover. Use simulation to catch layout bugs and do the final validation on the device."],
      ["Page speed on mobile", "Mobile networks are slower and processors weaker. Compress images (WebP or AVIF), defer scripts that block rendering, and measure with Lighthouse or PageSpeed Insights in mobile mode. Core Web Vitals, loading, interactivity and visual stability, are also a search ranking factor."],
      ["Before you ship", "Simulation catches most layout bugs, but do the final check on real devices, especially Safari on iPhone and Chrome on Android."],
    ],
  },
};
