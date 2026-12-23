// Testes da medicao nativa (T7). Toda rede de medicao e interceptada, anotada e abortada.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const BLOQUEIO = /googletagmanager\.com|google-analytics\.com|googleadservices\.com|doubleclick\.net|google\.com\/pagead|google\.com\/ccm|facebook\.com\/tr|connect\.facebook\.net|clarity\.ms/;
const PAGINA_TESTE = '/medicao-teste-outra';

async function preparar(page: Page) {
  const bloqueadas: string[] = [];
  await page.route(BLOQUEIO, (r) => { bloqueadas.push(r.request().url()); return r.abort(); });
  // Pagina que so existe no teste: serve o HTML da home em outro caminho.
  const html = readFileSync('dist/index.html', 'utf8');
  await page.route(`**${PAGINA_TESTE}*`, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: html }));
  // Registra o estado do dataLayer no momento em que o script do GTM e inserido.
  await page.addInitScript(() => {
    const w = window as any;
    w.__gtm = [];
    for (const m of ['appendChild', 'insertBefore'] as const) {
      const orig = (Node.prototype as any)[m];
      (Node.prototype as any)[m] = function (n: any, ...r: any[]) {
        if (n && n.tagName === 'SCRIPT' && /googletagmanager/.test(n.src || '')) {
          w.__gtm.push((w.dataLayer || []).map((x: any) => (Object.prototype.toString.call(x) === '[object Arguments]' ? Array.from(x) : x)));
        }
        return orig.call(this, n, ...r);
      };
    }
  });
  return bloqueadas;
}

const camada = (page: Page) => page.evaluate(() =>
  ((window as any).dataLayer || []).map((x: any) => (Object.prototype.toString.call(x) === '[object Arguments]' ? { gtag: Array.from(x) } : x)));
const eventos = async (page: Page, nome: string) => (await camada(page)).filter((x: any) => x.event === nome);
const sessao = (page: Page, k: string) => page.evaluate((k) => sessionStorage.getItem(k), k);
const local = (page: Page, k: string) => page.evaluate((k) => localStorage.getItem(k), k);

test.describe('medicao', () => {
  test.use({ timezoneId: 'America/Sao_Paulo' });

  test('entrada com gclid: consentimento, eventos, atribuicao e referrer interno', async ({ page }) => {
    const bloqueadas = await preparar(page);
    await page.goto('/?gclid=TESTE123&utm_source=google');
    await page.waitForLoadState('domcontentloaded');
    const dl = await camada(page);

    expect(dl[0].gtag.slice(0, 2)).toEqual(['consent', 'default']);
    expect(dl[0].gtag[2]).toMatchObject({ ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });
    expect(dl[0].gtag[2].region).toHaveLength(32);
    expect(dl[1].gtag).toEqual(['consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' }]);
    expect(dl.slice(2, 4).map((x: any) => x.gtag)).toEqual([['set', 'ads_data_redaction', true], ['set', 'url_passthrough', true]]);

    const vpv = await eventos(page, 'virtual_page_view');
    expect(vpv).toHaveLength(1);
    expect(vpv[0].page_path).toBe('/');
    expect(vpv[0].page_location).toContain('gclid=TESTE123');
    expect(vpv[0].page_title).toBe(await page.title());
    expect(vpv[0].page_title.length).toBeGreaterThan(0);

    const lp = await eventos(page, 'lp_loaded');
    expect(lp).toEqual([{ event: 'lp_loaded', landing_page: '/', origem: 'G', gclid_present: true, utm_source: 'google' }]);

    const attr = JSON.parse((await sessao(page, 'tc_attr'))!);
    expect(attr).toMatchObject({ gclid: 'TESTE123', utm_source: 'google', landing_page: '/' });
    expect(await sessao(page, 'tc_landing')).toBe('/');
    expect(await sessao(page, 'tc_lp_sent')).toBe('1');
    expect(JSON.parse((await local(page, 'tc_click_ids'))!)).toMatchObject({ gclid: 'TESTE123' });
    expect(await local(page, 'tc_attr_last')).not.toBeNull();

    await page.reload();
    expect(await eventos(page, 'lp_loaded')).toHaveLength(0);
    expect(await eventos(page, 'virtual_page_view')).toHaveLength(1);

    await page.goto(PAGINA_TESTE);
    expect((await eventos(page, 'virtual_page_view'))[0].page_path).toBe(PAGINA_TESTE);
    expect(await eventos(page, 'lp_loaded')).toHaveLength(0);

    // Navegacao interna (referrer do mesmo host) com outro gclid nao substitui tc_attr.
    await page.evaluate(() => { location.href = '/?gclid=OUTRO'; });
    await page.waitForURL(/gclid=OUTRO/);
    expect(await page.evaluate(() => document.referrer)).toContain(PAGINA_TESTE);
    expect(JSON.parse((await sessao(page, 'tc_attr'))!).gclid).toBe('TESTE123');

    // Sem gtm_debug e fora do host de producao, nenhuma tentativa de GTM.
    expect(bloqueadas.filter((u) => u.includes('googletagmanager'))).toEqual([]);
    expect(await page.evaluate(() => (window as any).__gtm.length)).toBe(0);
  });

  test('GTM com gtm_debug carrega depois do consentimento padrao e e abortado', async ({ page }) => {
    const bloqueadas = await preparar(page);
    const req = page.waitForRequest(/googletagmanager\.com\/gtm\.js\?id=GTM-TS9Z9C5J/);
    await page.goto('/?gtm_debug=1');
    await req;
    const instantes = await page.evaluate(() => (window as any).__gtm);
    expect(instantes).toHaveLength(1);
    expect(instantes[0][0].slice(0, 2)).toEqual(['consent', 'default']);
    expect(instantes[0][1].slice(0, 2)).toEqual(['consent', 'default']);
    expect(instantes[0].some((x: any) => x.event === 'gtm.js')).toBe(true);
    expect(bloqueadas.some((u) => u.includes('googletagmanager.com/gtm.js'))).toBe(true);
    // GTM roda no head, antes dos eventos de pagina, que saem uma vez no DOMContentLoaded.
    expect(instantes[0].some((x: any) => x.event === 'virtual_page_view')).toBe(false);
    await page.waitForLoadState('domcontentloaded');
    expect(await eventos(page, 'virtual_page_view')).toHaveLength(1);
    expect(await eventos(page, 'lp_loaded')).toHaveLength(1);
    expect(await eventos(page, 'gtm.js')).toHaveLength(1);
  });

  test('cookie tc_consent gera update', async ({ page, context }) => {
    await preparar(page);
    const v = encodeURIComponent(JSON.stringify({ ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted', v: 1, data: '2026-10-14' }));
    await context.addCookies([{ name: 'tc_consent', value: v, url: test.info().project.use.baseURL! }]);
    await page.goto('/');
    const dl = await camada(page);
    expect(dl[2].gtag).toEqual(['consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' }]);
  });
});

test.describe('fuso Europe/Lisbon', () => {
  test.use({ timezoneId: 'Europe/Lisbon' });

  test('sem aceite nao grava chaves persistentes, com aceite grava', async ({ page, context }) => {
    await preparar(page);
    await page.goto('/?gclid=TESTE123');
    expect(await sessao(page, 'tc_attr')).not.toBeNull();
    expect(await local(page, 'tc_click_ids')).toBeNull();
    expect(await local(page, 'tc_attr_last')).toBeNull();

    const v = encodeURIComponent(JSON.stringify({ ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted', v: 1, data: '2026-10-14' }));
    await context.addCookies([{ name: 'tc_consent', value: v, url: test.info().project.use.baseURL! }]);
    await page.goto('/?gclid=OUTRO');
    expect(JSON.parse((await local(page, 'tc_click_ids'))!)).toMatchObject({ gclid: 'OUTRO' });
  });
});

// Revisao v1, item 2: fusos de paises da lista fora do prefixo Europe/.
for (const tz of ['Atlantic/Canary', 'Asia/Nicosia', 'Atlantic/Reykjavik', 'Europe/Moscow']) {
  test.describe(`fuso ${tz}`, () => {
    test.use({ timezoneId: tz });
    test('sem aceite nao grava chaves persistentes', async ({ page }) => {
      await preparar(page);
      await page.goto('/?gclid=TZ1');
      expect(await sessao(page, 'tc_attr')).not.toBeNull();
      expect(await local(page, 'tc_click_ids')).toBeNull();
      expect(await local(page, 'tc_attr_last')).toBeNull();
    });
  });
}

// Revisao v1, item 3: escolha gravada como negada apaga as chaves persistentes, mesmo fora da Europa.
test.describe('cookie negado fora da Europa', () => {
  test.use({ timezoneId: 'America/Sao_Paulo' });
  test('apaga tc_attr_last e tc_click_ids', async ({ page, context }) => {
    await preparar(page);
    await page.goto('/?gclid=BR1');
    expect(await local(page, 'tc_click_ids')).not.toBeNull();
    const v = encodeURIComponent(JSON.stringify({ ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', v: 1 }));
    await context.addCookies([{ name: 'tc_consent', value: v, url: test.info().project.use.baseURL! }]);
    await page.goto('/?gclid=BR2');
    expect(await local(page, 'tc_click_ids')).toBeNull();
    expect(await local(page, 'tc_attr_last')).toBeNull();
  });
});
