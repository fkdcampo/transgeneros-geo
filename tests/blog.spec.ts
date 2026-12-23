import { test, expect } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// T16: todo post portado na T11 responde na URL original.
const pasta = join(process.cwd(), 'src/content/blog');
const campo = (txt: string, nome: string) => txt.match(new RegExp(`^${nome}:\\s*"?([^"\\n]*)"?`, 'm'))?.[1];
const posts = readdirSync(pasta).filter((f) => f.endsWith('.md')).map((f) => {
  const txt = readFileSync(join(pasta, f), 'utf8');
  return { arquivo: f, rota: campo(txt, 'rotaOriginal')!, rascunho: campo(txt, 'rascunho') === 'true' };
});

test('há posts portados', () => {
  expect(posts.length).toBeGreaterThan(0);
  for (const p of posts) expect(p.rota, p.arquivo).toBeTruthy();
});

for (const p of posts.filter((x) => !x.rascunho)) {
  test(`post ${p.rota}`, async ({ page }) => {
    const r = await page.goto(p.rota);
    expect(r?.status()).toBe(200);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('[data-data]')).toHaveCount(1);
    await expect(page.locator('[data-autor]')).not.toContainText(/especialista/i);
    await expect(page.locator('#cta_section a[data-wa]')).toHaveCount(1);
    await expect(page.locator('#relacionados [data-relacionado]').first()).toBeVisible();
  });
}

for (const lista of ['/blog', '/artigos', '/it/blog', '/it/articoli']) {
  test(`lista ${lista}`, async ({ page }) => {
    const r = await page.goto(lista);
    expect(r?.status()).toBe(200);
    const n = await page.locator('[data-item-lista]').count();
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(30);
    const texto = (await page.locator('main').textContent()) ?? '';
    expect(texto).not.toContain('—');
  });
}
