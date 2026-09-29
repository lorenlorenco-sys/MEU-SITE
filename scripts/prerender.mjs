/* ──────────────────────────────────────────────────────────────────────────
   PRÉ-RENDERIZAÇÃO (roda depois do `vite build`)

   Para cada rota da lista abaixo, renderiza o React no Node e grava o HTML
   pronto em dist/<rota>/index.html. O visitante passa a receber a página já
   desenhada, em vez de um <div id="root"> vazio que só ganha conteúdo depois
   de ~200 KB de JavaScript baixarem e executarem.

   PARA ADICIONAR UMA ROTA NOVA: inclua o caminho no array ROTAS.
   ────────────────────────────────────────────────────────────────────── */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const ROTAS = [
  "/",
  "/analise-estrutural",
  "/mentoriamulherinteira",
  "/sobre",
  "/metodo",
  "/gps-psiquico",
  "/ebook",
];

const MARCADOR = '<div id="root"></div>';

// pathToFileURL é obrigatório: no Windows, resolve() devolve "C:\...", e o
// import() dinâmico do Node rejeita isso (ERR_UNSUPPORTED_ESM_URL_SCHEME,
// "Received protocol 'c:'"). Convertido para file:///C:/... funciona nos
// três sistemas.
const { render } = await import(pathToFileURL(resolve(raiz, "dist-ssr/entry-server.js")).href);
const template = readFileSync(resolve(raiz, "dist/index.html"), "utf-8");

if (!template.includes(MARCADOR)) {
  console.error(`✗ index.html não contém ${MARCADOR} — nada foi pré-renderizado.`);
  process.exit(1);
}

let falhas = 0;

// Grava no <head> o título, descrição, canonical e OG que o <SEOHead> da rota
// declarou durante o render (ver src/components/SEOHead.tsx).
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function aplicarHead(html, seo) {
  if (!seo) return html;
  const url = new URL(seo.url).href;
  const troca = (re, valor) => { html = html.replace(re, (_m, a, b) => `${a}${esc(valor)}${b}`); };
  troca(/(<title>)[^<]*(<\/title>)/, seo.title);
  troca(/(<meta name="title" content=")[^"]*(")/, seo.title);
  troca(/(<meta name="description" content=")[^"]*(")/, seo.description);
  troca(/(<link rel="canonical" href=")[^"]*(")/, url);
  troca(/(<meta property="og:url" content=")[^"]*(")/, url);
  troca(/(<meta property="og:title" content=")[^"]*(")/, seo.title);
  troca(/(<meta property="og:description" content=")[^"]*(")/, seo.description);
  troca(/(<meta property="og:image" content=")[^"]*(")/, seo.image);
  troca(/(<meta name="twitter:url" content=")[^"]*(")/, url);
  troca(/(<meta name="twitter:title" content=")[^"]*(")/, seo.title);
  troca(/(<meta name="twitter:description" content=")[^"]*(")/, seo.description);
  troca(/(<meta name="twitter:image" content=")[^"]*(")/, seo.image);
  return html;
}

for (const rota of ROTAS) {
  try {
    globalThis.__SEO_HEAD__ = undefined;
    const appHtml = await render(rota);

    // Trava de segurança: HTML nunca deve conter byte nulo. Se aparecer,
    // o navegador o mostra como caractere corrompido no meio do texto.
    if (appHtml.includes("\u0000")) {
      throw new Error("HTML gerado contém byte nulo (\\u0000)");
    }

    const html = aplicarHead(template, globalThis.__SEO_HEAD__).replace(MARCADOR, `<div id="root">${appHtml}</div>`);

    // Gravamos DUAS cópias de cada rota. Motivo: o Cloudflare Pages, ao
    // receber /analise-estrutural, só encontra dist/analise-estrutural/
    // index.html se antes redirecionar para /analise-estrutural/ (com barra).
    // Esse 301 extra custa uma ida e volta ao servidor em cada clique de
    // anúncio. Com o arquivo plano analise-estrutural.html, o Pages responde
    // 200 direto na URL sem barra. A versão em pasta fica como reserva, para
    // quem chegar pelo endereço com barra no fim.
    const destinos =
      rota === "/"
        ? [resolve(raiz, "dist/index.html")]
        : [
            resolve(raiz, `dist${rota}.html`),
            resolve(raiz, `dist${rota}/index.html`),
          ];

    for (const destino of destinos) {
      mkdirSync(dirname(destino), { recursive: true });
      writeFileSync(destino, html);
    }

    const kb = (Buffer.byteLength(appHtml) / 1024).toFixed(1);
    console.log(`  ✓ ${rota.padEnd(22)} ${kb.padStart(7)} kB de HTML`);
  } catch (err) {
    falhas++;
    console.error(`  ✗ ${rota} — ${err.message}`);
  }
}

if (falhas > 0) {
  console.error(`\n✗ ${falhas} rota(s) falharam na pré-renderização.`);
  process.exit(1);
}
console.log(`\n✓ ${ROTAS.length} rotas pré-renderizadas.`);
