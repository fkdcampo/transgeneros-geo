// T18: valida SEO técnico sobre o dist/. Title, description e canonical únicos por página; JSON-LD válido e com
// campos por tipo; sem PlasticSurgery nem AggregateRating; sitemap cobre as páginas indexáveis; nada de rascunho
// nem de marcador [[confirmar no dist.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { IDIOMAS, idiomaDaRota } from '../src/i18n/idiomas.ts';

const raiz = new URL('../', import.meta.url).pathname;
const DIST = raiz + 'dist/';
const SITE = 'https://transgeneros.online';
const erros = [];

const arquivos = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? arquivos(p) : [p];
});
const todos = arquivos(DIST);
const htmls = todos.filter((a) => a.endsWith('.html'));
const rotaDe = (arq) => {
  const r = '/' + arq.slice(DIST.length).replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
  return r.replace(/\/$/, '') || '/';
};
const conta = (html, re) => (html.match(re) ?? []).length;

const obrigatorios = {
  MedicalClinic: ['name', 'legalName', 'taxID', 'identifier', 'address', 'geo', 'telephone', 'email', 'url', 'logo', 'image', 'sameAs', 'contactPoint'],
  WebSite: ['url', 'name', 'inLanguage'],
  Person: ['name', 'alternateName', 'honorificPrefix', 'jobTitle', 'identifier', 'alumniOf', 'worksFor', 'sameAs'],
  MedicalProcedure: ['name', 'description', 'url', 'procedureType'],
  FAQPage: ['mainEntity'],
  BreadcrumbList: ['itemListElement'],
  BlogPosting: ['headline', 'datePublished', 'dateModified', 'author', 'publisher', 'image', 'inLanguage'],
  ScholarlyArticle: ['headline', 'author'],
  Book: ['name', 'author'],
};
const tipos = (n) => [].concat(n['@type'] ?? []);

const indexaveis = [];
for (const arq of htmls) {
  const rota = rotaDe(arq);
  const html = readFileSync(arq, 'utf8');
  const noindex = /<meta name="robots" content="noindex/.test(html);
  if (conta(html, /<title>/g) !== 1) erros.push(`${rota}: title ausente ou repetido`);
  if (conta(html, /<meta name="description"/g) !== 1) erros.push(`${rota}: description ausente ou repetida`);
  const canon = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
  if (canon.length !== 1) erros.push(`${rota}: canonical ausente ou repetido`);
  else {
    if (!canon[0].startsWith(SITE) || (canon[0] !== SITE && canon[0].endsWith('/'))) erros.push(`${rota}: canonical fora do padrão ${canon[0]}`);
    if (canon[0] !== SITE + (rota === '/' ? '' : rota)) erros.push(`${rota}: canonical ${canon[0]} não é a própria rota`);
  }
  for (const k of ['og:title', 'og:description', 'og:url', 'og:image', 'og:locale', 'og:type']) {
    if (!html.includes(`property="${k}"`)) erros.push(`${rota}: sem ${k}`);
  }
  if (!html.includes('name="twitter:card" content="summary_large_image"')) erros.push(`${rota}: sem twitter summary_large_image`);
  // I1: nos N idiomas do site, og:locale e inLanguage da página batem com o lang do html.
  const lang = html.match(/<html[^>]*\blang="([^"]+)"/)?.[1];
  const def = IDIOMAS.find((d) => d.codigo === lang);
  if (def) {
    const og = html.match(/property="og:locale" content="([^"]+)"/)?.[1];
    if (og !== def.og) erros.push(`${rota}: og:locale ${og}, esperado ${def.og}`);
    if (idiomaDaRota(rota) !== 'pt-BR' && idiomaDaRota(rota) !== lang) erros.push(`${rota}: lang ${lang} fora do prefixo do idioma`);
  }
  if (/PlasticSurgery/.test(html)) erros.push(`${rota}: contém PlasticSurgery`);
  if (/AggregateRating/.test(html)) erros.push(`${rota}: contém AggregateRating`);
  if (/medicalSpecialty/.test(html)) erros.push(`${rota}: contém medicalSpecialty`);

  const blocos = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (!noindex && !blocos.length) erros.push(`${rota}: sem JSON-LD`);
  for (const b of blocos) {
    let dado;
    try { dado = JSON.parse(b); } catch (e) { erros.push(`${rota}: JSON-LD inválido (${e.message})`); continue; }
    const nos = dado['@graph'] ?? [dado];
    for (const n of nos) {
      for (const t of tipos(n)) {
        for (const c of obrigatorios[t] ?? []) if (n[c] === undefined || n[c] === '' ) erros.push(`${rota}: ${t} sem ${c}`);
      }
      if (tipos(n).includes('MedicalClinic')) {
        const cp = n.contactPoint;
        if ('availableLanguage' in n) erros.push(`${rota}: availableLanguage direto em MedicalClinic`);
        if (!cp || cp['@type'] !== 'ContactPoint' || !cp.telephone || !cp.email || !Array.isArray(cp.availableLanguage) || !['pt-BR','it','en','es','fr','de'].every(l => cp.availableLanguage.includes(l))) erros.push(`${rota}: ContactPoint incompleto`);
      }
      const lang = html.match(/<html[^>]*\blang="([^"]+)"/)?.[1];
      if (typeof n['@id'] === 'string' && n['@id'].endsWith('#pagina') && n.inLanguage !== lang) erros.push(`${rota}: inLanguage ${n.inLanguage}, esperado ${lang}`);
    }
  }
  if (!noindex) indexaveis.push(rota);
}

// Sitemap
const locs = new Set(todos.filter((a) => /sitemap-\d+\.xml$/.test(a))
  .flatMap((a) => [...readFileSync(a, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, '').replace(/\/$/, '') || '/')));
if (!locs.size) erros.push('sitemap vazio ou ausente');
for (const r of indexaveis) if (!locs.has(r)) erros.push(`sitemap não cobre ${r}`);
if (locs.has('/404')) erros.push('sitemap contém /404');

// Rascunhos
const content = raiz + 'src/content/';
for (const arq of arquivos(content).filter((a) => /\.(md|ya?ml)$/.test(a))) {
  let txt = readFileSync(arq, 'utf8');
  if (arq.endsWith('.md')) txt = txt.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  if (!/^rascunho:\s*true\s*$/m.test(txt)) continue;
  for (const k of ['rota', 'rotaOriginal']) {
    const r = txt.match(new RegExp(`^${k}:\\s*["']?([^"'\\n]+)`, 'm'))?.[1];
    if (r && [join(DIST, r + '.html'), join(DIST, r, 'index.html')].some(existsSync)) erros.push(`rascunho publicado: ${r}`);
    if (r && locs.has(r)) erros.push(`rascunho no sitemap: ${r}`);
  }
}

// Marcadores de pendência
for (const a of todos.filter((x) => /\.(html|txt|xml|json|webmanifest)$/.test(x))) {
  if (/\[\[confirm/.test(readFileSync(a, 'utf8'))) erros.push(`${a.slice(DIST.length)}: contém [[confirm`);
}

// Arquivos públicos
for (const f of ['robots.txt', 'llms.txt', 'og/padrao.jpg', 'favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'site.webmanifest', 'sitemap-index.xml']) {
  if (!existsSync(DIST + f)) erros.push(`dist sem ${f}`);
}
if (!readdirSync(DIST).some((n) => /^[0-9a-f]{32}\.txt$/.test(n))) erros.push('dist sem chave IndexNow');

if (erros.length) {
  console.log(erros.join('\n'));
  console.log(`\nSEO: ${erros.length} erro(s) em ${htmls.length} páginas.`);
  process.exit(1);
}
const contagem = IDIOMAS.map((d) => `${d.codigo} ${indexaveis.filter((r) => idiomaDaRota(r) === d.codigo).length}`).join(', ');
console.log(`SEO ok: ${htmls.length} páginas, ${indexaveis.length} indexáveis (${contagem}), ${locs.size} URLs no sitemap.`);
