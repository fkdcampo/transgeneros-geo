// Orçamentos de peso da decisão 16 (T21):
// - JS próprio <= 30 KB gzip na primeira carga (scripts do site + imports estáticos, sem GTM);
// - CSS <= 30 KB gzip (folhas linkadas + <style> inline);
// - imagem do LCP <= 120 KB no celular (Playwright, emulação de celular, medição bloqueada).
// JS e CSS valem para todas as páginas de dist; LCP nas páginas do Lighthouse.
// Uso: node tests/budget.mjs   (depois do build)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { spawn } from 'node:child_process';
import { chromium, devices } from '@playwright/test';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');
const KB = 1024;
const LIM = { js: 30 * KB, css: 30 * KB, lcp: 120 * KB };
const PAGINAS_LCP = ['/', '/procedimentos/feminizacao-facial', '/contato', '/blog/noticia/avancos-cirurgia-afirmacao-genero-2026'];
const BLOQUEIO = /googletagmanager\.com|google-analytics\.com|googleadservices\.com|doubleclick\.net|google\.com\/pagead|google\.com\/ccm|facebook\.com\/tr|connect\.facebook\.net|clarity\.ms/;

const gz = (s) => gzipSync(s).length;
const htmls = [];
(function andar(d) { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) andar(p); else if (extname(n) === '.html') htmls.push(p); } })(DIST);

// Arquivo JS do site e seus imports estáticos (recursivo).
function jsComImports(url, vistos) {
  if (vistos.has(url)) return 0; vistos.add(url);
  const arq = join(DIST, url); if (!existsSync(arq)) return 0;
  const src = readFileSync(arq);
  let total = gz(src);
  for (const m of src.toString().matchAll(/(?:import\s*(?:[^'"()]*?from\s*)?|import\()\s*["'](\.{1,2}\/[^"']+|\/[^"']+)["']/g)) {
    total += jsComImports(new URL(m[1], 'http://x' + url).pathname, vistos);
  }
  return total;
}

const falhas = []; let maxJs = [0, ''], maxCss = [0, ''];
for (const arq of htmls) {
  const html = readFileSync(arq, 'utf8');
  const rel = arq.slice(DIST.length);
  const vistos = new Set();
  let js = 0;
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1]; const src = attrs.match(/\ssrc="([^"]+)"/)?.[1];
    if (/type="application\/(ld\+)?json"/.test(attrs)) continue;
    if (src) { if (src.startsWith('/')) js += jsComImports(src, vistos); }
    else js += gz(m[2]);
  }
  let css = 0;
  for (const m of html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)) {
    const href = m[0].match(/href="([^"]+)"/)?.[1];
    if (href?.startsWith('/') && existsSync(join(DIST, href))) css += gz(readFileSync(join(DIST, href)));
  }
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) css += gz(m[1]);
  if (js > maxJs[0]) maxJs = [js, rel];
  if (css > maxCss[0]) maxCss = [css, rel];
  if (js > LIM.js) falhas.push(`${rel}: JS ${(js / KB).toFixed(1)} KB gzip > 30`);
  if (css > LIM.css) falhas.push(`${rel}: CSS ${(css / KB).toFixed(1)} KB gzip > 30`);
}
console.log(`JS próprio, maior página: ${(maxJs[0] / KB).toFixed(1)} KB gzip (${maxJs[1]}), ${htmls.length} páginas`);
console.log(`CSS, maior página: ${(maxCss[0] / KB).toFixed(1)} KB gzip (${maxCss[1]})`);

// Imagem do LCP no celular.
const PORT = Number(process.env.BUDGET_PORT) || 4932;
const BASE = `http://127.0.0.1:${PORT}`;
const server = spawn('npx', ['astro', 'preview', '--port', String(PORT), '--host', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let ok = false;
  for (let i = 0; i < 150 && !ok; i++) { try { ok = (await fetch(BASE)).ok; } catch { await sleep(200); } }
  if (!ok) throw new Error('astro preview não subiu');
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'] });
  await ctx.route(BLOQUEIO, (r) => r.abort());
  for (const p of PAGINAS_LCP) {
    const page = await ctx.newPage();
    await page.goto(BASE + p, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    const lcp = await page.evaluate(() => new Promise((res) => {
      new PerformanceObserver((l) => { const e = l.getEntries().at(-1); res({ url: e.url, tag: e.element?.tagName || '' }); })
        .observe({ type: 'largest-contentful-paint', buffered: true });
    }));
    let bytes = 0;
    if (lcp.url) bytes = await page.evaluate((u) => performance.getEntriesByName(u)[0]?.encodedBodySize || 0, lcp.url);
    if (lcp.url && !bytes) { const r = await fetch(lcp.url); bytes = (await r.arrayBuffer()).byteLength; }
    console.log(`LCP ${p}: ${lcp.url ? `${lcp.url.replace(BASE, '')} ${(bytes / KB).toFixed(1)} KB` : `texto (${lcp.tag})`}`);
    if (bytes > LIM.lcp) falhas.push(`${p}: imagem do LCP ${(bytes / KB).toFixed(1)} KB > 120`);
    await page.close();
  }
  await browser.close();
} finally { server.kill(); }

for (const f of falhas) console.log(`FALHA  ${f}`);
if (!falhas.length) console.log('PASSA  orçamentos da decisão 16');
process.exit(falhas.length ? 1 : 0);
