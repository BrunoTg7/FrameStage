import type { Lang } from "@/lib/i18n";

export type ToolId =
  | "whatsapp" | "wifi" | "pix"
  | "compress" | "convert" | "icons" | "palette"
  | "meta" | "bio" | "privacy"
  | "security" | "links" | "sitemap" | "domain";

export type Group = "qr" | "image" | "create" | "check";

interface Text { slug: string; title: string; short: string; about: string[] }
export interface ToolInfo { id: ToolId; group: Group; label: Record<Lang, string>; pt: Text; en: Text }

export const groups: Record<Group, Record<Lang, string>> = {
  qr: { pt: "QR Code e links", en: "QR codes and links" },
  image: { pt: "Imagens e cores", en: "Images and colors" },
  create: { pt: "Criar para o seu site", en: "Create for your site" },
  check: { pt: "Verificar um site", en: "Check a website" },
};

const t = (slug: string, title: string, short: string, ...about: string[]): Text => ({ slug, title, short, about });

export const tools: ToolInfo[] = [
  { id: "whatsapp", group: "qr", label: { pt: "WhatsApp", en: "WhatsApp" },
    pt: t("link-whatsapp", "Link de WhatsApp com QR Code", "Crie um link que abre a conversa com a mensagem pronta.",
      "Quem clica no link ou aponta a câmera para o QR Code abre uma conversa com você, sem precisar salvar o número.",
      "Use no cardápio, no panfleto, na vitrine, no Instagram ou no botão do seu site. Digite o número com DDD; se não colocar o código do país, usamos o do Brasil (55)."),
    en: t("whatsapp-link", "WhatsApp link with QR code", "Create a link that opens a chat with the message already typed.",
      "Anyone who clicks the link or scans the QR code opens a chat with you, without saving your number.",
      "Use it on menus, flyers, shop windows, social profiles or a button on your site. Include the country code; numbers with up to 11 digits are treated as Brazilian (55).") },
  { id: "wifi", group: "qr", label: { pt: "Wi-Fi", en: "Wi-Fi" },
    pt: t("qr-code-wifi", "QR Code do Wi-Fi", "O cliente conecta apontando a câmera, sem digitar a senha.",
      "O código guarda o nome da rede e a senha. A maioria dos celulares atuais conecta direto pela câmera.",
      "Imprima e deixe no balcão, na mesa ou na recepção. Quem ler o código consegue ver a senha, então use a rede de visitantes, se tiver uma."),
    en: t("wifi-qr-code", "Wi-Fi QR code", "Guests connect by pointing the camera, no password typing.",
      "The code stores the network name and password. Most current phones connect straight from the camera.",
      "Print it for the counter, tables or reception. Anyone who scans it can see the password, so use a guest network if you have one.") },
  { id: "pix", group: "qr", label: { pt: "Pix", en: "Pix" },
    pt: t("gerador-pix", "Gerador de Pix Copia e Cola", "Crie o código e o QR do Pix para cobrar no balcão ou no cardápio.",
      "O código é o Pix estático: o dinheiro vai direto para a sua chave, e o FrameStage não participa do pagamento nem recebe taxa.",
      "Antes de divulgar, leia o QR com o app do seu banco e confira o nome de quem recebe. Faça um pagamento de teste de valor baixo. O site não confirma se o pagamento foi feito: confira sempre no seu banco."),
    en: t("pix-generator", "Pix payment code generator", "Create a Brazilian Pix code and QR to charge at the counter or on a menu.",
      "This is a static Pix code: money goes straight to your key, and FrameStage takes no part in the payment and no fee.",
      "Before sharing it, scan the QR with your bank app, check the recipient name and send a small test payment. This site cannot confirm payments: always check your bank.") },
  { id: "compress", group: "image", label: { pt: "Comprimir", en: "Compress" },
    pt: t("comprimir-imagem", "Compressor de imagens", "Deixe as fotos mais leves para o site abrir mais rápido.",
      "Foto pesada é uma das causas mais comuns de site lento. Aqui você reduz o tamanho escolhendo a qualidade e a largura máxima.",
      "As imagens são processadas no seu próprio navegador e não são enviadas para nenhum servidor."),
    en: t("image-compressor", "Image compressor", "Make photos lighter so your site loads faster.",
      "Heavy photos are a common cause of slow sites. Reduce their size by choosing quality and maximum width.",
      "Images are processed in your own browser and never uploaded to a server.") },
  { id: "convert", group: "image", label: { pt: "Converter", en: "Convert" },
    pt: t("converter-imagem", "Conversor e redimensionador de imagens", "Troque entre JPG, PNG e WebP e ajuste para redes sociais.",
      "Converta o formato ou gere a imagem no tamanho certo para post, story ou capa de link.",
      "No modo preencher, as bordas que sobram são cortadas; no modo caber, a imagem fica inteira. Tudo acontece no seu navegador."),
    en: t("image-converter", "Image converter and resizer", "Switch between JPG, PNG and WebP and resize for social media.",
      "Convert the format or produce the right size for a post, story or link cover.",
      "Fill crops what overflows; fit keeps the whole picture. Everything happens in your browser.") },
  { id: "icons", group: "image", label: { pt: "Ícones", en: "Icons" },
    pt: t("gerador-de-icones", "Gerador de ícones e favicon", "Crie os ícones do site e do aplicativo a partir da logo.",
      "O favicon é o desenho pequeno na aba do navegador. O celular usa ícones maiores quando alguém adiciona o site à tela inicial.",
      "Envie uma logo quadrada, de preferência com 512 pixels ou mais. Você baixa um arquivo .zip com os ícones e o código para colar no site."),
    en: t("icon-generator", "Favicon and app icon generator", "Create site and app icons from your logo.",
      "The favicon is the small picture on the browser tab. Phones use larger icons when someone adds your site to the home screen.",
      "Send a square logo, ideally 512 pixels or more. You download a .zip with the icons and the code to paste in your site.") },
  { id: "palette", group: "image", label: { pt: "Cores", en: "Colors" },
    pt: t("paleta-de-cores", "Paleta de cores e contraste", "Tire as cores da logo e veja se o texto fica legível.",
      "Envie a logo para descobrir os códigos das cores principais. Depois teste um texto sobre um fundo.",
      "A nota de contraste segue as diretrizes WCAG: 4,5 ou mais para texto comum e 3 ou mais para títulos grandes."),
    en: t("color-palette", "Color palette and contrast checker", "Extract your logo colors and check text legibility.",
      "Send your logo to get the codes of its main colors, then try text over a background.",
      "The contrast score follows WCAG: 4.5 or more for body text and 3 or more for large headings.") },
  { id: "meta", group: "create", label: { pt: "Meta tags", en: "Meta tags" },
    pt: t("gerador-meta-tags", "Gerador de título, descrição e imagem de link", "Monte como o seu link aparece no Google e no WhatsApp.",
      "O título e a descrição aparecem na busca; a imagem aparece quando o link é enviado no WhatsApp e nas redes.",
      "Preencha, baixe a imagem de 1200 × 630 e mande o código para quem cuida do site colar no início da página. O Google pode escolher mostrar um texto diferente do seu."),
    en: t("meta-tag-generator", "Title, description and link image generator", "Build how your link looks on Google and WhatsApp.",
      "Title and description show up in search; the image shows when the link is shared on chat apps and social media.",
      "Fill in the fields, download the 1200 × 630 image and send the code to whoever maintains your site. Google may choose to show different text.") },
  { id: "bio", group: "create", label: { pt: "Link na bio", en: "Link in bio" },
    pt: t("link-na-bio", "Gerador de link na bio", "Uma página simples com seus contatos e links.",
      "Monte uma página com nome, frase, WhatsApp, Instagram, endereço e outros links, e baixe como um único arquivo.",
      "O FrameStage não hospeda a página. Publique o arquivo index.html onde preferir, como Netlify, Vercel ou a sua hospedagem, e coloque o endereço na bio."),
    en: t("link-in-bio", "Link in bio page generator", "A simple page with your contacts and links.",
      "Build a page with your name, tagline, WhatsApp, Instagram, address and other links, and download it as a single file.",
      "FrameStage does not host it. Publish the index.html wherever you like, such as Netlify, Vercel or your own hosting, and put the address in your bio.") },
  { id: "privacy", group: "create", label: { pt: "Privacidade", en: "Privacy" },
    pt: t("gerador-politica-de-privacidade", "Gerador de política de privacidade", "Um modelo inicial para o site do seu cliente.",
      "Marque o que o site coleta e copie um texto inicial, escrito com a LGPD em mente.",
      "É um modelo e não substitui um advogado. Confira se cada frase é verdadeira para o site antes de publicar, principalmente se houver dados sensíveis ou de crianças."),
    en: t("privacy-policy-generator", "Privacy policy generator", "A starting template for a client website.",
      "Tick what the site collects and copy a starting text.",
      "It is a template and does not replace a lawyer. Check every sentence is true for the site before publishing, especially with sensitive or children's data.") },
  { id: "security", group: "check", label: { pt: "Segurança", en: "Security" },
    pt: t("verificador-de-seguranca", "Verificador de segurança do site", "Confira o cadeado (HTTPS), o certificado e as proteções básicas.",
      "Verificamos se o site usa HTTPS, se o certificado é válido, quando vence e quais cabeçalhos de proteção ele envia.",
      "É uma conferência básica, não um teste de invasão: um resultado todo verde não garante que o site é seguro."),
    en: t("security-checker", "Website security checker", "Check HTTPS, the certificate and basic protections.",
      "We check whether the site uses HTTPS, whether the certificate is valid and when it expires, and which protective headers it sends.",
      "This is a basic check, not a penetration test: all green does not guarantee the site is secure.") },
  { id: "links", group: "check", label: { pt: "Links quebrados", en: "Broken links" },
    pt: t("links-quebrados", "Verificador de links quebrados", "Ache botões e links de uma página que não abrem.",
      "Lemos os links da página informada e testamos até 40 deles.",
      "Links criados só por JavaScript podem não aparecer. Alguns sites, como redes sociais, recusam visitas automáticas: eles aparecem como não confirmados."),
    en: t("broken-link-checker", "Broken link checker", "Find links on a page that do not open.",
      "We read the links of the page you enter and test up to 40 of them.",
      "Links created only by JavaScript may be missed. Some sites, such as social networks, refuse automatic visits: they show as unconfirmed.") },
  { id: "sitemap", group: "check", label: { pt: "Sitemap", en: "Sitemap" },
    pt: t("verificador-sitemap-robots", "Verificador de sitemap e robots.txt", "Veja se o Google consegue achar as páginas do site.",
      "O robots.txt diz aos buscadores o que eles podem visitar. O sitemap é a lista das páginas do site.",
      "Ter os dois ajuda o Google a descobrir páginas, mas não garante que elas apareçam na busca."),
    en: t("sitemap-checker", "Sitemap and robots.txt checker", "See whether search engines can find your pages.",
      "robots.txt tells search engines what they may visit. The sitemap lists the site's pages.",
      "Having both helps Google discover pages, but does not guarantee they will rank or be indexed.") },
  { id: "domain", group: "check", label: { pt: "Domínio", en: "Domain" },
    pt: t("validade-do-dominio", "Validade do domínio", "Veja quando o domínio do site vence.",
      "Se o domínio vencer e não for renovado, o site e os e-mails param, e outra pessoa pode acabar registrando o nome.",
      "A data vem do registro oficial (RDAP). Algumas extensões não informam. Anote a data na agenda: o FrameStage não envia avisos."),
    en: t("domain-expiry", "Domain expiry checker", "See when a domain expires.",
      "If a domain lapses, the site and email stop working and someone else may end up registering the name.",
      "The date comes from the official registry (RDAP). Some extensions do not publish it. Put it in your calendar: FrameStage sends no reminders.") },
];

export const basePath = (lang: Lang) => (lang === "en" ? "/tools" : "/pt/ferramentas");
export const toolPath = (tool: ToolInfo, lang: Lang) => `${basePath(lang)}/${tool[lang].slug}`;

const show = (href: string, title: string, short: string) => ({ href, title, short });

/** The tools that live in the showroom itself. */
export const showroomTools = [
  { id: "screens", label: { pt: "Showroom", en: "Showroom" }, pt: show("/pt", "Teste de responsividade", "Veja o site em celular, tablet e computador."), en: show("/", "Responsive design test", "See your site on phone, tablet and desktop.") },
  { id: "seo", label: { pt: "SEO & OG", en: "SEO & OG" }, pt: show("/pt?tool=seo", "Prévia de SEO e Open Graph", "Como o link aparece no Google e no WhatsApp."), en: show("/?tool=seo", "SEO and Open Graph preview", "How your link looks on Google and WhatsApp.") },
  { id: "pagespeed", label: { pt: "Performance", en: "Performance" }, pt: show("/pt?tool=pagespeed", "Auditoria de performance", "Notas de velocidade no celular e no computador."), en: show("/?tool=pagespeed", "Performance audit", "Speed scores on phone and desktop.") },
  { id: "export", label: { pt: "Exportar PNG", en: "Export PNG" }, pt: show("/pt?tool=export", "Exportar mockup em PNG", "Imagem do site nos aparelhos para mostrar ao cliente."), en: show("/?tool=export", "Export PNG mockup", "A picture of your site on devices to show clients.") },
];
