import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const QA = 'docs/qa/t13';
const rotas = ['/', '/procedimentos', '/procedimentos/feminizacao-facial'];

test('home: hero, CTAs, médico, orientações, internacional', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('a[data-cta-id="hero_agendar"], [data-cta="hero_agendar"], a[href*="wa.me"]').first()).toBeVisible();
  const html = await page.content();
  // C3: o hero do Lovable tem um só botão de WhatsApp; o segundo leva a #procedimentos.
  for (const id of ['hero_agendar', 'cta_section']) expect(html).toContain(id);
  // C3: a home do Lovable não tem bloco do médico; nome e CRMs seguem visíveis no bloco legal da home.
  const medico = page.locator('#bloco-legal');
  await expect(medico).toContainText('José Carlos Martins Júnior');
  await expect(medico).toContainText('CRM/SC 18281');
  await expect(medico).toContainText('CRM/SP 161421');
  // C3: publicações e cidades saíram da home do Lovable; a home leva ao artigo e à página internacional.
  await expect(page.locator('#orientacoes a[href="/artigos/apoio-psicologico-transicao"]')).toHaveCount(1);
  expect(await page.locator('main a[href="/internacional"]').count()).toBeGreaterThan(0);
  const corpo = (await page.locator('#sobre, #robotica').allInnerTexts()).join(' ').toLowerCase();
  for (const termo of ['primeira', 'pioneir', 'especialista']) expect(corpo).not.toContain(termo);
});

test('procedimentos: lista e página', async ({ page }) => {
  await page.goto('/procedimentos');
  expect(await page.locator('[data-procedimento]').count()).toBeGreaterThan(5);
  await page.goto('/procedimentos/feminizacao-facial');
  await expect(page.locator('h1')).toHaveText('Feminização Facial');
  await expect(page.locator('[data-resumo]')).toBeVisible();
  const html = await page.content();
  expect(html).toContain('procedimento_agendar');
  expect(html).toContain('cta_section');
  await expect(page.locator('nav ol a[href="/procedimentos"]')).toHaveCount(1);
  await expect(page.locator('#relacionados a')).not.toHaveCount(0);
});

for (const rota of rotas) {
  test(`axe ${rota}`, async ({ page }) => {
    await page.goto(rota);
    const r = await new AxeBuilder({ page }).analyze();
    const graves = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    console.log(graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`).join('\n'));
    expect(graves).toEqual([]);
  });

  test(`screenshots ${rota}`, async ({ page }) => {
    const nome = rota === '/' ? 'home' : rota.slice(1).replace(/\//g, '-');
    for (const [v, w, h] of [['mobile', 390, 844], ['desktop', 1440, 900]] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(rota, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); }));
      });
      await page.screenshot({ path: `${QA}/${nome}-${v}.png`, fullPage: true });
    }
  });
}
