// T17: valida hreflang sobre o dist/. Cada alternate aponta para página existente que aponta de volta,
// há autorreferência e x-default em todo grupo. Também confere que toda URL it e de landing do manifesto
// existe no dist com o lang certo.
// I1: N idiomas, lidos de src/i18n/idiomas.ts. Todo hreflang é de um idioma do site, a URL de cada alternate
// fica no prefixo do idioma e toda página sob /<prefixo> tem o lang do idioma.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { IDIOMAS, idiomaDaRota, idiomaSite } from '../src/i18n/idiomas.ts';

const DIST = new URL('../dist/', import.meta.url).pathname;
const SITE = 'https://www.transgeneros.com.br';
const MANIFESTO = '/Users/rodrigobrag4/.atem/exports/transgender/site-v2/backup-lovable/manifesto.json';
const erros = [];

function htmls(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? htmls(p) : n.endsWith('.html') ? [p] : [];
  });
}
const rotaDe = (arq) => {
  const r = '/' + arq.slice(DIST.length).replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '');
  return r === '/' ? '/' : r.replace(/\/$/, '');
};
const arquivoDe = (rota) => [join(DIST, rota, 'index.html'), join(DIST, rota + '.html')].find(existsSync);
const ler = (rota) => { const a = arquivoDe(rota); return a ? readFileSync(a, 'utf8') : null; };
const alternates = (html) => [...html.matchAll(/<link[^>]+rel="alternate"[^>]*>/g)].map((m) => ({
  hreflang: m[0].match(/hreflang="([^"]+)"/)?.[1],
  rota: (m[0].match(/href="([^"]+)"/)?.[1] ?? '').replace(SITE, '').replace(/\/$/, '') || '/',
})).filter((a) => a.hreflang);
const langDe = (html) => html.match(/<html[^>]*\blang="([^"]+)"/)?.[1];

let grupos = 0;
// L1: as landings originais usam o código real (pt-PT, en-GB, de-CH), da família pt-BR, en e de.
const hreflangs = new Set([...IDIOMAS.map((d) => d.hreflang), 'pt-PT', 'en-GB', 'de-CH']);
const porIdioma = Object.fromEntries(IDIOMAS.map((d) => [d.codigo, 0]));
for (const arq of htmls(DIST)) {
  const rota = rotaDe(arq);
  const html = readFileSync(arq, 'utf8');
  const alts = alternates(html);
  const lang0 = langDe(html);
  const dono = idiomaDaRota(rota);
  if (dono !== 'pt-BR' && idiomaSite(lang0) !== dono) erros.push(`${rota}: lang ${lang0}, esperado ${dono} pelo prefixo`);
  if (!alts.length) continue;
  porIdioma[dono] = (porIdioma[dono] ?? 0) + 1;
  for (const a of alts) {
    if (a.hreflang !== 'x-default' && !hreflangs.has(a.hreflang)) erros.push(`${rota}: hreflang ${a.hreflang} fora de src/i18n/idiomas.ts`);
    // L1: a versão fica no prefixo da família, ou na raiz (pt-BR e landings originais, que não têm prefixo).
    if (a.hreflang !== 'x-default' && idiomaDaRota(a.rota) !== idiomaSite(a.hreflang) && idiomaDaRota(a.rota) !== 'pt-BR') erros.push(`${rota}: alternate ${a.hreflang} ${a.rota} fora do prefixo do idioma`);
  }
  if (new Set(alts.map((a) => a.hreflang)).size !== alts.length) erros.push(`${rota}: hreflang repetido`);
  grupos++;
  const lang = langDe(html);
  if (!alts.some((a) => a.hreflang === lang && a.rota === rota)) erros.push(`${rota}: sem autorreferência (${lang})`);
  const xd = alts.filter((a) => a.hreflang === 'x-default');
  if (xd.length !== 1) erros.push(`${rota}: x-default ausente ou repetido`);
  // L1: x-default na versão pt (pt-BR ou pt-PT) ou, sem ela, na original sem prefixo.
  else if (idiomaDaRota(xd[0].rota) !== 'pt-BR' || (alts.some((a) => a.hreflang !== 'x-default' && idiomaSite(a.hreflang) === 'pt-BR') && idiomaSite(langDe(ler(xd[0].rota) ?? '')) !== 'pt-BR')) erros.push(`${rota}: x-default não aponta para pt-BR`);
  for (const a of alts.filter((x) => x.hreflang !== 'x-default')) {
    const alvo = ler(a.rota);
    if (!alvo) { erros.push(`${rota}: alternate ${a.hreflang} ${a.rota} não existe`); continue; }
    if (langDe(alvo) !== a.hreflang) erros.push(`${rota}: ${a.rota} tem lang ${langDe(alvo)}, esperado ${a.hreflang}`);
    if (!alternates(alvo).some((b) => b.rota === rota && b.hreflang === lang)) erros.push(`${rota}: ${a.rota} não aponta de volta`);
  }
}

// Manifesto: URLs /it/* e landings de país.
const landings = {
  '/cirurgia-afirmacao-genero-portugal': 'pt-PT', '/chirurgia-affermazione-genere-italia': 'it',
  '/chirurgie-affirmation-genre-france': 'fr', '/cirugia-afirmacion-genero-espana': 'es',
  '/geschlechtsangleichung-deutschland': 'de', '/geschlechtsangleichung-schweiz': 'de-CH',
  '/gender-affirmation-surgery-england': 'en-GB',
};
if (existsSync(MANIFESTO)) {
  const m = JSON.parse(readFileSync(MANIFESTO, 'utf8'));
  // V1.3: URL antiga que virou 301 no vercel.json não precisa existir no dist.
  const redirecionadas = new Set(JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).redirects.map((r) => r.source.replace('{/}?', '')));
  for (const p of m.paginas) {
    const esperado = p.path === '/it' || p.path.startsWith('/it/') ? 'it' : landings[p.path];
    if (!esperado || redirecionadas.has(p.path)) continue;
    const html = ler(p.path);
    if (!html) { erros.push(`manifesto: ${p.path} não existe no dist`); continue; }
    if (langDe(html) !== esperado) erros.push(`manifesto: ${p.path} lang ${langDe(html)}, esperado ${esperado}`);
  }
} else console.warn('manifesto ausente; só a parte de hreflang foi verificada');

if (erros.length) { console.error(erros.join('\n')); console.error(`\n${erros.length} erro(s)`); process.exit(1); }
console.log(`hreflang ok: ${grupos} páginas com alternates (${Object.entries(porIdioma).map(([k, v]) => `${k} ${v}`).join(', ')}); manifesto it e landings ok`);
