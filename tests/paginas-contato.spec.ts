import { test, expect } from '@playwright/test';

test('T15 /contato: cta_id, NAP, mapa sem iframe', async ({ page }) => {
  await page.goto('/contato');
  for (const id of ['contato_duvidas', 'contato_agendar_consulta', 'contato_consulta_video', 'contato_contato_geral', 'contato_virtual_video']) {
    await expect(page.locator(`main [data-cta-id="${id}"]`)).toHaveCount(1);
  }
  await expect(page.locator('main a[href="tel:+5547997539629"]')).toHaveCount(1);
  await expect(page.locator('main a[href="mailto:clinicadr.martins@hotmail.com"]')).toHaveCount(1);
  await expect(page.locator('[data-endereco]')).toContainText('R. Armando Odebrecht, 70, Salas 807-808, Garcia, Blumenau/SC, 89020-403');
  await expect(page.locator('[data-horario]')).toHaveText('Segunda a Sexta: 8h às 18h');
  const mapa = page.getByRole('link', { name: 'Abrir no mapa' });
  await expect(mapa).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\//);
  await expect(page.locator('main iframe')).toHaveCount(0);
});

test('T15 /internacional: cidades sem data e CTAs', async ({ page }) => {
  await page.goto('/internacional');
  await expect(page.locator('main [data-cta-id="internacional_lisboa"]')).toHaveCount(1);
  await expect(page.locator('main [data-cta-id="internacional_avaliacao"]')).toHaveCount(1);
  const cidades = page.locator('[data-cidade]');
  expect(await cidades.count()).toBeGreaterThan(0);
  await expect(page.locator('main [data-cta-id^="card_appointment_"]')).toHaveCount(await cidades.count());
  const texto = await page.locator('#cidades').textContent();
  expect(texto).not.toMatch(/\d{1,2}\/\d{1,2}|\b20\d\d\b/);
});

test('T15 404: pt-BR com links e CTA', async ({ page }) => {
  const r = await page.goto('/rota-que-nao-existe');
  expect(r?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  for (const href of ['/', '/procedimentos', '/contato']) {
    await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1);
  }
  await expect(page.locator('main [data-wa]')).toHaveCount(1);
});
