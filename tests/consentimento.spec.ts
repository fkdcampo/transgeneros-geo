// Testes do banner de consentimento (T9). Toda rede de medicao e abortada.
import { test, expect, type Page } from '@playwright/test';

const BLOQUEIO = /googletagmanager\.com|google-analytics\.com|googleadservices\.com|doubleclick\.net|google\.com\/pagead|google\.com\/ccm|facebook\.com\/tr|connect\.facebook\.net|clarity\.ms/;

async function preparar(page: Page) {
  await page.route(BLOQUEIO, (r) => r.abort());
  await page.addInitScript(() => {
    const w = window as any;
    w.__gtm = [];
    const orig = Node.prototype.appendChild;
    (Node.prototype as any).appendChild = function (n: any) {
      if (n && n.tagName === 'SCRIPT' && /googletagmanager/.test(n.src || '')) {
        w.__gtm.push((w.dataLayer || []).map((x: any) => (Object.prototype.toString.call(x) === '[object Arguments]' ? { gtag: Array.from(x) } : x)));
      }
      return orig.call(this, n);
    };
  });
}

const camada = (page: Page) => page.evaluate(() =>
  ((window as any).dataLayer || []).map((x: any) => (Object.prototype.toString.call(x) === '[object Arguments]' ? { gtag: Array.from(x) } : x)));
const updates = (dl: any[]) => dl.filter((x) => x.gtag && x.gtag[0] === 'consent' && x.gtag[1] === 'update');
const cookie = async (page: Page) => {
  const c = (await page.context().cookies()).find((x) => x.name === 'tc_consent');
  return c ? { ...c, json: JSON.parse(decodeURIComponent(c.value)) } : undefined;
};

test.describe('consentimento', () => {
  test.use({ timezoneId: 'America/Sao_Paulo' });

  test('aparece na primeira visita, aceitar grava e recarregar nao mostra', async ({ page }) => {
    await preparar(page);
    await page.goto('/?gtm_debug=1');
    const banner = page.locator('#banner-consentimento');
    await expect(banner).toBeVisible();
    await expect(banner.locator('a[href="/politica-de-privacidade"]')).toBeVisible();
    await banner.locator('[data-consentimento="aceitar"]').click();
    await expect(banner).toBeHidden();

    const c = await cookie(page);
    expect(c?.json).toMatchObject({ ad_storage: 'granted', analytics_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', v: 1 });
    expect(typeof c?.json.ts).toBe('string');
    expect(c?.sameSite).toBe('Lax');
    expect(c?.secure).toBe(true);
    expect(c?.path).toBe('/');
    const dias = ((c!.expires * 1000) - Date.now()) / 864e5;
    expect(dias).toBeGreaterThan(179);
    expect(dias).toBeLessThan(181);

    const dl = await camada(page);
    expect(updates(dl).at(-1).gtag[2]).toEqual({ ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
    expect(dl.some((x: any) => x.event === 'consent_update')).toBe(true);

    await page.reload();
    await page.waitForLoadState('load');
    await expect(banner).toBeHidden();
    const gtm = await page.evaluate(() => (window as any).__gtm);
    expect(gtm.length).toBeGreaterThan(0);
    expect(updates(gtm[0])).toHaveLength(1);
    expect(updates(gtm[0])[0].gtag[2].ad_storage).toBe('granted');
  });

  test('recusar manda denied', async ({ page }) => {
    await preparar(page);
    await page.goto('/');
    await page.locator('[data-consentimento="recusar"]').click();
    const c = await cookie(page);
    expect(c?.json).toMatchObject({ ad_storage: 'denied', analytics_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', v: 1 });
    const u = updates(await camada(page));
    expect(u.at(-1).gtag[2]).toEqual({ ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
  });

  test('recusar apaga tc_attr_last e tc_click_ids', async ({ page }) => {
    await preparar(page);
    await page.goto('/?gclid=BR9&utm_source=google');
    expect(await page.evaluate(() => localStorage.getItem('tc_click_ids'))).not.toBeNull();
    await page.locator('[data-consentimento="recusar"]').click();
    expect(await page.evaluate(() => localStorage.getItem('tc_click_ids'))).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem('tc_attr_last'))).toBeNull();
  });

  test('botao do rodape reabre o banner', async ({ page }) => {
    await preparar(page);
    await page.goto('/');
    await page.locator('[data-consentimento="recusar"]').click();
    const banner = page.locator('#banner-consentimento');
    await expect(banner).toBeHidden();
    await page.locator('#preferencias-cookies').click();
    await expect(banner).toBeVisible();
  });

  test('aceite em fuso Europe grava as chaves persistentes', async ({ browser }) => {
    const ctx = await browser.newContext({ timezoneId: 'Europe/Lisbon', baseURL: test.info().project.use.baseURL! });
    const page = await ctx.newPage();
    await preparar(page);
    await page.goto('/?gclid=EU1&utm_source=google');
    expect(await page.evaluate(() => localStorage.getItem('tc_attr_last'))).toBeNull();
    await page.locator('[data-consentimento="aceitar"]').click();
    expect(JSON.parse((await page.evaluate(() => localStorage.getItem('tc_attr_last')))!).gclid).toBe('EU1');
    expect(JSON.parse((await page.evaluate(() => localStorage.getItem('tc_click_ids')))!).gclid).toBe('EU1');
    await ctx.close();
  });

  test('aceite em fuso Atlantic/Canary tambem espera o aceite', async ({ browser }) => {
    const ctx = await browser.newContext({ timezoneId: 'Atlantic/Canary', baseURL: test.info().project.use.baseURL! });
    const page = await ctx.newPage();
    await preparar(page);
    await page.goto('/?gclid=IC1');
    expect(await page.evaluate(() => localStorage.getItem('tc_click_ids'))).toBeNull();
    await page.locator('[data-consentimento="aceitar"]').click();
    expect(JSON.parse((await page.evaluate(() => localStorage.getItem('tc_click_ids')))!).gclid).toBe('IC1');
    await ctx.close();
  });

  test('banner italiano: politica e horario no idioma', async ({ page }) => {
    await preparar(page);
    await page.goto('/it/contatti');
    await expect(page.locator('#banner-consentimento a')).toHaveText('Informativa sulla privacy');
    await expect(page.locator('footer')).toContainText('Lunedì–venerdì');
  });
});
