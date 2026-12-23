// Uso: node scripts/checar-rotas.mjs <baseUrl> [--idioma xx]
// Lê o sitemap do alvo (sitemap-index.xml e filhos) e confere 200 em cada URL, trocando o host
// canônico pelo baseUrl. Com --idioma, só as URLs daquele idioma (it = /it e /it/..., en, es, fr, de idem; pt = o resto).
import { IDIOMAS } from '../src/i18n/idiomas.ts';
const args = process.argv.slice(2);
const base = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--idioma');
const iIdx = args.indexOf('--idioma');
const idioma = iIdx >= 0 ? args[iIdx + 1] : null;
if (!base) { console.error('uso: node scripts/checar-rotas.mjs <baseUrl> [--idioma xx]'); process.exit(2); }
const PREFIXOS = IDIOMAS.filter((d) => d.prefixo).map((d) => d.prefixo.slice(1));

const locs = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return [...(await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
};
const paraAlvo = (u) => { const x = new URL(u); return new URL(x.pathname + x.search, base).toString(); };

let urls = [];
for (const s of await locs(new URL('/sitemap-index.xml', base))) urls.push(...(await locs(paraAlvo(s))));
urls = [...new Set(urls.map((u) => new URL(u).pathname))];
const idiomaDe = (p) => PREFIXOS.find((x) => p === `/${x}` || p.startsWith(`/${x}/`)) || 'pt';
if (idioma) urls = urls.filter((p) => idiomaDe(p) === idioma);
if (!urls.length) { console.error('nenhuma URL no sitemap para o filtro'); process.exit(1); }

const falhas = [];
const fila = [...urls];
await Promise.all(Array.from({ length: 8 }, async () => {
  while (fila.length) {
    const p = fila.shift();
    let status = 0;
    try { status = (await fetch(new URL(p, base), { redirect: 'manual' })).status; } catch (e) { status = 'erro: ' + e.message; }
    if (status !== 200) falhas.push(`${status} ${p}`);
  }
}));
for (const f of falhas.sort()) console.log(`FALHA ${f}`);
console.log(`${urls.length - falhas.length}/${urls.length} com 200${idioma ? ` (idioma ${idioma})` : ''}`);
process.exit(falhas.length ? 1 : 0);
