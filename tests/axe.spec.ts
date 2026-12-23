// axe em 8 páginas-chave (T21, decisão 16) e nas 7 landings (C7a): nenhuma violação séria nem crítica.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const BLOQUEIO = /googletagmanager\.com|google-analytics\.com|googleadservices\.com|doubleclick\.net|google\.com\/pagead|google\.com\/ccm|facebook\.com\/tr|connect\.facebook\.net|clarity\.ms/;
const PAGINAS = ['/', '/procedimentos', '/procedimentos/feminizacao-facial', '/contato', '/dr-martins', '/blog', '/internacional', '/it',
  '/chirurgia-affermazione-genere-italia', '/chirurgie-affirmation-genre-france', '/cirugia-afirmacion-genero-espana',
  '/cirurgia-afirmacao-genero-portugal', '/gender-affirmation-surgery-england', '/geschlechtsangleichung-deutschland',
  '/geschlechtsangleichung-schweiz'];

for (const caminho of PAGINAS) {
  test(`axe ${caminho}`, async ({ page }) => {
    await page.route(BLOQUEIO, (r) => r.abort());
    await page.goto(caminho, { waitUntil: 'load' });
    const { violations } = await new AxeBuilder({ page }).analyze();
    const graves = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.impact} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(graves).toEqual([]);
  });
}

// I1: uma página de cada idioma novo (en, es, fr, de), a primeira do sitemap. Sem tradução, pula com aviso.
const doSitemap = [...readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
for (const idioma of ['en', 'es', 'fr', 'de']) {
  const amostra = doSitemap.find((c) => c === `/${idioma}` || c.startsWith(`/${idioma}/`));
  test(`axe idioma ${idioma}`, async ({ page }) => {
    if (!amostra) {
      console.warn(`[axe] idioma ${idioma} ainda sem página traduzida no sitemap; teste pulado`);
      test.skip(true, `idioma ${idioma} ainda sem tradução`);
      return;
    }
    await page.route(BLOQUEIO, (r) => r.abort());
    await page.goto(amostra, { waitUntil: 'load' });
    const { violations } = await new AxeBuilder({ page }).analyze();
    const graves = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.impact} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(graves).toEqual([]);
  });
}
