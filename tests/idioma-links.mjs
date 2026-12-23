// L1: teste de guarda do idioma na navegação. Para cada página do dist, todo link interno (<a href>) que
// leva a uma página de outro idioma falha quando a página de destino tem versão no idioma da página atual.
// As equivalências vêm do próprio dist (link rel="alternate" hreflang de cada página), então o teste vale
// para o que foi publicado. Família de idioma: pt-PT conta como pt-BR, en-GB como en, de-CH como de.
// Exceções: o seletor de idioma (links com atributo hreflang), os <link rel="alternate">, que não são <a>,
// o link da página para a própria versão em outro idioma e o link explícito para a home de outro idioma (/it...).
// Também falha se um card de artigo de landing ficar sem href.
// Uso: node tests/idioma-links.mjs [dist]
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const DIST = resolve(process.argv[2] ?? new URL('../dist/', import.meta.url).pathname);
const SITE = 'https://www.transgeneros.com.br';

const familia = (l) => {
  const base = String(l ?? '').split('-')[0].toLowerCase();
  return base === 'pt' ? 'pt-BR' : base;
};
function htmls(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? htmls(p) : n.endsWith('.html') ? [p] : [];
  });
}
const rotaDe = (arq) => {
  const r = '/' + arq.slice(DIST.length).replace(/^\//, '').replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '');
  return r === '/' ? '/' : r.replace(/\/$/, '');
};
const normal = (href) => {
  let u = href.replace(SITE, '');
  if (!u.startsWith('/') || u.startsWith('//')) return null;
  u = u.split('#')[0].split('?')[0];
  if (/\.(pdf|xml|txt|jpg|jpeg|png|webp|avif|svg|ico|webmanifest|json)$/i.test(u)) return null;
  return u.length > 1 ? u.replace(/\/$/, '') : u || null;
};

const paginas = new Map();
for (const arq of htmls(DIST)) {
  const html = readFileSync(arq, 'utf8');
  const lang = html.match(/<html[^>]*\blang="([^"]+)"/)?.[1];
  const alts = [...html.matchAll(/<link[^>]+rel="alternate"[^>]*>/g)]
    .map((m) => ({ hreflang: m[0].match(/hreflang="([^"]+)"/)?.[1], rota: normal(m[0].match(/href="([^"]+)"/)?.[1] ?? '') }))
    .filter((a) => a.hreflang && a.hreflang !== 'x-default' && a.rota);
  paginas.set(rotaDe(arq), { html, lang, alts });
}

// Versão da página em cada família: rota -> { familia: rota }.
const versoes = (rota) => {
  const p = paginas.get(rota);
  const g = {};
  if (p) { g[familia(p.lang)] = rota; for (const a of p.alts) g[familia(a.hreflang)] ??= a.rota; }
  return g;
};

const erros = [];
let links = 0;
const porIdioma = {};
for (const [rota, p] of paginas) {
  const fam = familia(p.lang);
  porIdioma[fam] = (porIdioma[fam] ?? 0) + 1;
  for (const m of p.html.matchAll(/<a\b[^>]*>/g)) {
    const tag = m[0];
    if (/\shreflang=/.test(tag)) continue; // seletor de idioma
    const href = tag.match(/\shref="([^"]*)"/)?.[1];
    if (!href) continue;
    const alvo = normal(href);
    if (!alvo || !paginas.has(alvo)) continue;
    links++;
    const famAlvo = familia(paginas.get(alvo).lang);
    if (famAlvo === fam) continue;
    // Link da página para a própria versão em outro idioma (por exemplo "tradução da Política de Privacidade
    // em português") é troca de idioma deliberada, como o seletor.
    if (Object.values(versoes(rota)).includes(alvo)) continue;
    // Link explícito para a home de outro idioma ("Sito in italiano" -> /it) é escolha de idioma, como o seletor.
    if (/^\/(it|en|es|fr|de)$/.test(alvo)) continue;
    const certo = versoes(alvo)[fam];
    if (certo && certo !== alvo) erros.push(`${rota} (${p.lang}): link para ${alvo} (${paginas.get(alvo).lang}); existe ${certo}`);
  }
}

// L1: card de artigo das landings sem link (o card vira <div> quando o artigo não foi resolvido).
let cards = 0;
for (const [rota, p] of paginas) {
  if (!p.html.includes('data-pagina-generica="landing"')) continue;
  for (const m of p.html.matchAll(/<(a|div)\b[^>]*class="w-full text-left flex items-start gap-4[^"]*"[^>]*>/g)) {
    cards++;
    if (m[1] !== 'a' || !/\shref="\/[^"]*"/.test(m[0])) erros.push(`${rota} (${p.lang}): card de artigo sem href`);
  }
}
console.log(`cards de artigo nas landings: ${cards}`);

console.log(`idioma-links: ${paginas.size} páginas, ${links} links internos verificados, por idioma ${JSON.stringify(porIdioma)}`);
if (erros.length) {
  console.error(`${erros.length} link(s) trocam de idioma quando a página equivalente existe:`);
  for (const e of [...new Set(erros)].slice(0, 200)) console.error('  ' + e);
  process.exit(1);
}
console.log('OK: nenhum link interno troca de idioma quando a equivalente existe.');
