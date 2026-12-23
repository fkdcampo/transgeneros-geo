import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const QA = 'docs/qa/t6';

test.describe('T6 layout base', () => {
  test('mostra header, hero, cards, FAQ, video e footer', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header').first()).toBeVisible();
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('picture img[fetchpriority="high"][loading="eager"]')).toHaveCount(1);
    // C3: o hero do Lovable troca de imagem no celular; uma fonte avif e uma webp por tamanho de tela.
    await expect(page.locator('picture source[type="image/avif"]')).toHaveCount(2);
    await expect(page.locator('picture source[type="image/webp"]')).toHaveCount(2);
    expect(await page.locator('#procedimentos a[href^="/procedimentos/"]').count()).toBeGreaterThanOrEqual(3);
    // FAQ da home só aparece quando o conteúdo tiver perguntas (T13).
    if (await page.locator('#faq').count()) expect(await page.locator('#faq details').count()).toBeGreaterThanOrEqual(1);
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.locator('#preferencias-cookies')).toHaveCount(1);
  });

  test('CTAs do WhatsApp com cta_id e mensagem base', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('a[data-wa][data-cta-id="header_agendar"]').first();
    const href = await header.getAttribute('href');
    expect(href).toBe('https://wa.me/5547997539629?text=' + encodeURIComponent('Olá, vim do site e gostaria de saber mais sobre os procedimentos da Transgender.'));
    await expect(header).toHaveAttribute('data-idioma', 'pt-BR');
    const flutuante = await page.locator('a[data-cta-id="floating_button"]').getAttribute('href');
    expect(flutuante).toContain(encodeURIComponent('Olá, vim do site e gostaria de saber mais sobre os procedimentos da Transgender.'));
  });

  test('bloco legal bate com a decisao 7', async ({ page }) => {
    await page.goto('/');
    const legal = (await page.locator('#bloco-legal').textContent()) ?? '';
    for (const trecho of [
      'Clinica da Plastica Transgender Center Brazil LTDA',
      'CNPJ 06.928.786/0001-98',
      'CNES 3332845',
      'R. Armando Odebrecht, 70, Salas 807-808, Garcia, Blumenau/SC, 89020-403',
      'Dra. Karina Mandelli, CRM 18539, RQE 10380',
      'Dr. José Carlos Martins Júnior',
      'CRM/SC 18281',
      'CRM/SP 161421',
    ]) expect(legal).toContain(trecho);
    const corpo = (await page.locator('body').textContent())?.toLowerCase() ?? '';
    expect(corpo).not.toContain('cirurgião plástico');
    expect(corpo).not.toContain('especialista');
  });

  test('video so carrega o arquivo no clique', async ({ page }) => {
    await page.goto('/');
    // C3: vídeos em destaque do Lovable em player próprio; o <video> só entra no clique.
    await expect(page.locator('.video-destaque video')).toHaveCount(0);
    await page.locator('.video-destaque button').first().click();
    await expect(page.locator('.video-destaque video[src^="/videos/"][preload="none"]')).toHaveCount(1);
  });

  test('menu mobile abre sem JS de terceiros', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('#menu-mobile-botao').click();
    await expect(page.locator('#menu-mobile nav a').first()).toBeVisible();
    await page.screenshot({ path: `${QA}/mobile-menu.png` });
  });

  test('axe sem violacao seria nem critica', async ({ page }) => {
    await page.goto('/');
    const r = await new AxeBuilder({ page }).analyze();
    const graves = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    console.log(graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`).join('\n'));
    expect(graves).toEqual([]);
  });

  test('screenshots', async ({ page }) => {
    for (const [nome, w, h] of [['mobile', 390, 844], ['desktop', 1440, 900]] as const) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); }));
      });
      await page.screenshot({ path: `${QA}/${nome}-dobra.png` });
      await page.screenshot({ path: `${QA}/${nome}-completa.png`, fullPage: true });
    }
  });
});
