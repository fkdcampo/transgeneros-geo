// Smoke de todas as URLs do sitemap (T21): 200, um H1, lang, console limpo, imagens com alt.
// Medição abortada: GTM, GA4, Ads, pixel e Clarity não saem do navegador.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const BLOQUEIO = /googletagmanager\.com|google-analytics\.com|googleadservices\.com|doubleclick\.net|google\.com\/pagead|google\.com\/ccm|facebook\.com\/tr|connect\.facebook\.net|clarity\.ms/;
const caminhos = [...readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

test('sitemap tem URLs', () => { expect(caminhos.length).toBeGreaterThan(10); });

for (const caminho of caminhos) {
  test(`smoke ${caminho}`, async ({ page }) => {
    const erros: string[] = [];
    await page.route(BLOQUEIO, (r) => r.abort());
    page.on('pageerror', (e) => erros.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() !== 'error') return;
      const loc = m.location()?.url || '';
      if (/ERR_FAILED|ERR_BLOCKED/.test(m.text()) && BLOQUEIO.test(loc)) return; // efeito do bloqueio da medição
      erros.push(`console: ${m.text()} ${loc}`);
    });
    const r = await page.goto(caminho, { waitUntil: 'load' });
    expect(r?.status(), 'status').toBe(200);
    await expect(page.locator('h1'), 'um H1').toHaveCount(1);
    expect(await page.locator('html').getAttribute('lang'), 'lang').toBeTruthy();
    const semAlt = await page.locator('img:not([alt])').evaluateAll((els) => els.map((e) => (e as HTMLImageElement).src));
    expect(semAlt, 'imagens sem alt').toEqual([]);
    expect(erros, 'erros no console').toEqual([]);
  });
}

// I1: uma página de cada idioma novo (en, es, fr, de), com o lang do idioma. Sem tradução publicada, pula com aviso.
for (const idioma of ['en', 'es', 'fr', 'de']) {
  const amostra = caminhos.find((c) => c === `/${idioma}` || c.startsWith(`/${idioma}/`));
  test(`smoke idioma ${idioma}`, async ({ page }) => {
    if (!amostra) {
      console.warn(`[smoke] idioma ${idioma} ainda sem página traduzida no sitemap; teste pulado`);
      test.skip(true, `idioma ${idioma} ainda sem tradução`);
      return;
    }
    await page.route(BLOQUEIO, (r) => r.abort());
    const r = await page.goto(amostra, { waitUntil: 'load' });
    expect(r?.status(), 'status').toBe(200);
    expect(await page.locator('html').getAttribute('lang'), 'lang').toBe(idioma);
    await expect(page.locator(`link[rel="alternate"][hreflang="${idioma}"]`), 'alternate do próprio idioma').toHaveCount(1);
    await expect(page.locator(`a[hreflang="${idioma}"][aria-current="true"]`), 'idioma ativo no seletor').toHaveCount(1);
  });
}
