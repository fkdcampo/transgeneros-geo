// Lighthouse mobile local, sem tags (decisão 16, T21). Medição bloqueada (GTM, GA4, Ads, Meta, Clarity).
// Metas: Performance >= 95, LCP <= 2000 ms, CLS <= 0,05, TBT <= 150 ms,
// Acessibilidade >= 95, Boas práticas >= 95, SEO = 100.
// SEO roda com o host do preview, que não é .vercel.app: o noindex do alias não entra aqui.
// JSON em node_modules/.cache/lh-site (o tests/budget.mjs lê a imagem do LCP daí).
// Uso: node tests/lighthouse.mjs
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';

const ROOT = new URL('..', import.meta.url).pathname;
const PORT = Number(process.env.LH_PORT) || 4931;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = `${ROOT}node_modules/.cache/lh-site`;
export const PAGINAS = [
  ['home', '/'],
  ['ffs', '/procedimentos/feminizacao-facial'],
  ['contato', '/contato'],
  ['post', '/blog/noticia/avancos-cirurgia-afirmacao-genero-2026'],
];
const LIM = { perf: 95, lcp: 2000, cls: 0.05, tbt: 150, a11y: 95, bp: 95, seo: 100 };
const BLOQ = ['*googletagmanager.com*', '*google-analytics.com*', '*googleadservices.com*', '*doubleclick.net*', '*facebook.net*', '*facebook.com*', '*clarity.ms*'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function esperar(url, ms = 30000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { try { if ((await fetch(url)).ok) return true; } catch {} await sleep(200); }
  return false;
}
function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  if (existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')) return null;
  try { return createRequire(import.meta.url)('playwright').chromium.executablePath(); } catch { return null; }
}
function medir(nome, url) {
  const arq = `${OUT}/${nome}.json`;
  const env = { ...process.env };
  const cp = chromePath(); if (cp) env.CHROME_PATH = cp;
  const r = spawnSync('npx', ['lighthouse', url,
    '--only-categories=performance,accessibility,best-practices,seo', '--form-factor=mobile', '--screenEmulation.mobile',
    '--output=json', `--output-path=${arq}`, '--quiet', '--chrome-flags=--headless=new',
    ...BLOQ.map((p) => `--blocked-url-patterns=${p}`)],
  { cwd: ROOT, env, stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8', timeout: 180000 });
  if (r.status !== 0 || !existsSync(arq)) return { erro: (r.stderr || '').split('\n').slice(-5).join(' ') || `status ${r.status}` };
  const j = JSON.parse(readFileSync(arq, 'utf8'));
  const c = (k) => Math.round((j.categories[k].score || 0) * 100);
  const a = j.audits;
  return {
    perf: c('performance'), a11y: c('accessibility'), bp: c('best-practices'), seo: c('seo'),
    lcp: Math.round(a['largest-contentful-paint'].numericValue),
    cls: Number(a['cumulative-layout-shift'].numericValue.toFixed(3)),
    tbt: Math.round(a['total-blocking-time'].numericValue),
  };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const server = spawn('npx', ['astro', 'preview', '--port', String(PORT), '--host', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  const falhas = []; const linhas = [];
  try {
    if (!(await esperar(BASE))) { console.log('FALHA  astro preview não subiu'); return 1; }
    for (const [nome, p] of PAGINAS) {
      // Uma remedição se a primeira falhar só em Performance/LCP/TBT (ruído de máquina).
      let m = medir(nome, BASE + p);
      if (!m.erro && (m.perf < LIM.perf || m.lcp > LIM.lcp || m.tbt > LIM.tbt)) m = medir(nome, BASE + p);
      linhas.push({ p, ...m });
      if (m.erro) { falhas.push(`${p}: lighthouse falhou: ${m.erro}`); continue; }
      if (m.perf < LIM.perf) falhas.push(`${p}: Performance ${m.perf} < ${LIM.perf}`);
      if (m.lcp > LIM.lcp) falhas.push(`${p}: LCP ${m.lcp} ms > ${LIM.lcp}`);
      if (m.cls > LIM.cls) falhas.push(`${p}: CLS ${m.cls} > ${LIM.cls}`);
      if (m.tbt > LIM.tbt) falhas.push(`${p}: TBT ${m.tbt} ms > ${LIM.tbt}`);
      if (m.a11y < LIM.a11y) falhas.push(`${p}: Acessibilidade ${m.a11y} < ${LIM.a11y}`);
      if (m.bp < LIM.bp) falhas.push(`${p}: Boas práticas ${m.bp} < ${LIM.bp}`);
      if (m.seo < LIM.seo) falhas.push(`${p}: SEO ${m.seo} < ${LIM.seo}`);
    }
  } finally { server.kill(); }
  console.log('# Lighthouse mobile, sem tags');
  console.table(linhas);
  for (const f of falhas) console.log(`FALHA  ${f}`);
  if (!falhas.length) console.log('PASSA  metas da decisão 16');
  return falhas.length;
}
main().then((f) => process.exit(f ? 1 : 0)).catch((e) => { console.error(e); process.exit(2); });
