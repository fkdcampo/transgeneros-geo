// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gruposComAlternates, hreflangDe, xDefaultDe } from './src/i18n/equivalentes.ts';
import { IDIOMAS } from './src/i18n/idiomas.ts';

const SITE = 'https://www.transgeneros.com.br';

// T18: lê rota, rascunho e atualizadoEm do frontmatter (md) e do YAML de primeiro nível em src/content.
function metaConteudo() {
  const raiz = new URL('./src/content/', import.meta.url).pathname;
  const arquivos = [];
  (function andar(d) {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) andar(p);
      else if (/\.(md|ya?ml)$/.test(n)) arquivos.push(p);
    }
  })(raiz);
  const rascunhos = new Set();
  const lastmod = new Map();
  for (const arq of arquivos) {
    let txt = readFileSync(arq, 'utf8');
    if (arq.endsWith('.md')) txt = txt.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    const campo = (k) => txt.match(new RegExp(`^${k}:\\s*["']?([^"'\\n]+)["']?\\s*$`, 'm'))?.[1]?.trim();
    const rotas = [campo('rota'), campo('rotaOriginal')].filter(Boolean);
    if (campo('rascunho') === 'true') rotas.forEach((r) => rascunhos.add(r));
    const data = campo('atualizadoEm') ?? campo('data');
    if (data && !Number.isNaN(Date.parse(data))) rotas.forEach((r) => lastmod.set(r, new Date(data).toISOString()));
  }
  return { rascunhos, lastmod };
}
const { rascunhos, lastmod } = metaConteudo();
const pares = new Map();
// I1: cada grupo de equivalência (src/i18n/equivalentes.ts) vira xhtml:link para todos os idiomas, x-default no pt-BR.
const url = (r) => SITE + (r === '/' ? '' : r);
for (const g of gruposComAlternates()) {
  const links = [...IDIOMAS.filter((d) => g[d.codigo]).map((d) => ({ url: url(g[d.codigo]), lang: hreflangDe(g[d.codigo]) })), { url: url(xDefaultDe(g)), lang: 'x-default' }];
  for (const d of IDIOMAS) if (g[d.codigo]) pares.set(g[d.codigo], links);
}
const rotaDe = (url) => new URL(url).pathname.replace(/\/$/, '') || '/';

export default defineConfig({
  site: SITE,
  trailingSlash: 'never',
  output: 'static',
  build: { format: 'file', inlineStylesheets: 'auto' },
  compressHTML: true,
  prefetch: false,
  // T21: imagens do Markdown ganham srcset (o celular baixava a largura cheia e atrasava o LCP).
  // C8: responsiveStyles desligado; o CSS do Astro (fora de camada) vencia as classes do Tailwind (h-full, h-20)
  // e mudava altura e recorte das imagens em relação ao Lovable. O preflight já dá max-width e height:auto.
  image: { layout: 'constrained', responsiveStyles: false },
  vite: { plugins: [tailwindcss()] },
  integrations: [
    mdx(),
    sitemap({
      filter: (pagina) => {
        const r = rotaDe(pagina);
        return r !== '/404' && r !== '/teste-codigo' && !rascunhos.has(r);
      },
      serialize: (item) => {
        const r = rotaDe(item.url);
        item.url = SITE + (r === '/' ? '' : r);
        const links = pares.get(r);
        if (links) item.links = links;
        else delete item.links;
        const lm = lastmod.get(r);
        if (lm) item.lastmod = lm;
        return item;
      },
    }),
  ],
});
