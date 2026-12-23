import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// T14: rota genérica e páginas institucionais. Roda contra o dist (astro preview).
const DIST = 'dist';

function htmls(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? htmls(p) : p.endsWith('.html') ? [p] : [];
  });
}
const rotaDe = (arq: string) => '/' + relative(DIST, arq).replace(/(\/)?index\.html$/, '').replace(/\.html$/, '');

// I6: a lista esperada sai do conteúdo. Cada arquivo de src/content/paginas fora de rascunho, com layout
// conteudo ou landing e chave sem página dedicada, gera exatamente uma rota genérica (o campo rota).
// Rota genérica sem arquivo correspondente, ou arquivo sem rota, reprova o teste.
const CHAVES_DEDICADAS = ['procedimentos', 'dr-martins', 'nossa-equipe', 'indicacoes', 'publicacoes'];
const LAYOUTS_GENERICOS = ['conteudo', 'landing'];
const PREFIXOS = (readFileSync('src/i18n/idiomas.ts', 'utf8').match(/prefixo: '[^']*'/g) ?? []).map((m) => m.slice(10, -1));
const campo = (fm: string, k: string) => fm.match(new RegExp(`^${k}:\\s*["']?([^"'\\n]+?)["']?\\s*$`, 'm'))?.[1];
const esperadas = readdirSync('src/content/paginas').filter((n) => n.endsWith('.md')).flatMap((n) => {
  const fm = readFileSync(join('src/content/paginas', n), 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const [rota, chave, layout] = [campo(fm, 'rota'), campo(fm, 'chave'), campo(fm, 'layout')];
  if (!rota || campo(fm, 'rascunho') === 'true' || !LAYOUTS_GENERICOS.includes(layout ?? '') || CHAVES_DEDICADAS.includes(chave ?? '')) return [];
  return [rota];
});

test('a lista derivada cobre os 6 idiomas', () => {
  expect(PREFIXOS.length).toBe(6);
  for (const pre of PREFIXOS.filter(Boolean)) expect(esperadas.some((r) => r.startsWith(pre + '/'))).toBe(true);
  expect(new Set(esperadas).size).toBe(esperadas.length);
});

test('rota genérica gera exatamente as entradas esperadas', () => {
  const geradas = htmls(DIST)
    .filter((a) => readFileSync(a, 'utf8').includes('data-pagina-generica'))
    .map(rotaDe).sort();
  expect(geradas).toEqual([...esperadas].sort());
  for (const dedicada of ['/', '/publicacoes', '/it/pubblicazioni', '/dr-martins', '/nossa-equipe', '/indicacoes', '/procedimentos', '/it/dr-martins', '/it/interventi']) {
    expect(geradas).not.toContain(dedicada);
  }
});

test('conteudo: H1, corpo e CTA cta_section', async ({ page }) => {
  await page.goto('/sobre');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('main a[data-cta-id="cta_section"]')).toHaveCount(1);
});

test('landing: idioma, cidades sem data e CTA por cidade', async ({ page }) => {
  await page.goto('/chirurgie-affirmation-genre-france');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('#cidades')).toContainText('Villes de consultation');
  const cards = page.locator('[data-cidade] a[data-cta-id^="card_appointment_"]');
  expect(await cards.count()).toBeGreaterThan(0);
  const texto = await page.locator('#cidades').innerText();
  expect(texto).not.toMatch(/\d{1,2}\/\d{1,2}|\d{4}/);
});

test('dr-martins: registros, formação, publicações, imprensa publicada e perfis', async ({ page }) => {
  await page.goto('/dr-martins');
  await expect(page.locator('[data-registro]')).toHaveText(['CRM/SC 18281', 'CRM/SP 161421']);
  await expect(page.locator('[data-formacao]')).toContainText('FURB');
  await expect(page.locator('[data-formacao]')).toContainText('2012');
  await expect(page.locator('main a[href="/publicacoes"]').first()).toBeVisible();
  await expect(page.locator('#imprensa [data-imprensa]')).toHaveCount(1);
  await expect(page.locator('a[href*="veja.abril"]')).toHaveCount(0);
  expect(await page.locator('[data-perfil]').count()).toBeGreaterThan(0);
  const corpo = (await page.locator('main').innerText()).toLowerCase();
  for (const termo of ['especialista', 'primeir', 'pioneir', 'rqe']) expect(corpo).not.toContain(termo);
});

test('nossa-equipe e indicacoes renderizam', async ({ page }) => {
  await page.goto('/nossa-equipe');
  expect(await page.locator('[data-membro]').count()).toBeGreaterThan(5);
  await page.goto('/indicacoes');
  expect(await page.locator('[data-indicacao]').count()).toBeGreaterThan(10);
  await expect(page.locator('#psicologia')).toBeVisible();
  // Médico sem RQE não aparece com título de especialista.
  await expect(page.locator('[data-indicacao]', { hasText: 'Victor Sousa Farinha' })).not.toContainText(/ista\b/);
  await expect(page.locator('#endocrinologia')).not.toContainText('Victor Sousa Farinha');
});
