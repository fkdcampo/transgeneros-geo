// T18: IndexNow. Lê as URLs dos sitemaps em dist/ e só envia com --enviar (sem a flag, apenas lista).
// Uso: npm run build && node scripts/indexnow.mjs [--enviar]
import { readFileSync, readdirSync } from 'node:fs';

const raiz = new URL('../', import.meta.url).pathname;
const HOST = 'www.transgeneros.com.br';
const chave = readdirSync(raiz + 'public').find((n) => /^[0-9a-f]{32}\.txt$/.test(n))?.replace('.txt', '');
if (!chave) { console.error('Chave IndexNow não encontrada em public/.'); process.exit(1); }

const dist = raiz + 'dist/';
const sitemaps = readdirSync(dist).filter((n) => /^sitemap-\d+\.xml$/.test(n));
const urls = sitemaps.flatMap((n) => [...readFileSync(dist + n, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
if (!urls.length) { console.error('Nenhuma URL no sitemap do dist. Rode o build antes.'); process.exit(1); }

const corpo = { host: HOST, key: chave, keyLocation: `https://${HOST}/${chave}.txt`, urlList: urls };
if (!process.argv.includes('--enviar')) {
  console.log(`${urls.length} URLs prontas para o IndexNow (chave ${chave}). Nada enviado; use --enviar.`);
  process.exit(0);
}
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(corpo) });
console.log(`IndexNow respondeu ${r.status} para ${urls.length} URLs.`);
if (!r.ok) process.exit(1);
