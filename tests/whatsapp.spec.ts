// Testes do WhatsApp em 1 clique (T8). Navegacao, iframe, aba de reserva e medicao sao interceptados.
import { test, expect, type Page } from '@playwright/test';
import { decodificar } from '../src/lib/codigo-invisivel';

const BLOQUEIO = /googletagmanager\.com|google-analytics\.com|googleadservices\.com|doubleclick\.net|google\.com\/pagead|google\.com\/ccm|facebook\.com\/tr|connect\.facebook\.net|clarity\.ms/;
const REGEX_CODIGO = /^\[[GMO]-[A-Z]{2,5}-\d{5}\]$/;
const NUMERO = '5547997539629';
const BASE = 'Olá, vim do site e gostaria de saber mais sobre os procedimentos da Transgender.';
// Modo invisivel: texto base e, colado ao fim, so caracteres de largura zero; o codigo sai decodificado.
function codigoDe(texto: string): string | null {
  if (!texto.startsWith(BASE)) return null;
  if (/[\p{L}\p{N}\p{P}\p{S}\s]/u.test(texto.slice(BASE.length))) return null;
  return decodificar(texto);
}

const UA = {
  iphoneSafari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  iphoneInstagram: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 340.0.0.22.109 (iPhone15,2; iOS 17_5; pt_BR)',
  androidChrome: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  androidInstagram: 'Mozilla/5.0 (Linux; Android 14; SM-S918B Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36 Instagram 340.0.0.22.109 Android',
  macChrome: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  macSafari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
  windowsChrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
};

type Caso = { nome: string; ua: string; tipo: 'android' | 'ios' | 'ios-app' | 'desktop'; mobile: boolean };
const casos: Caso[] = [
  { nome: 'iPhone Safari', ua: UA.iphoneSafari, tipo: 'ios', mobile: true },
  { nome: 'iPhone Instagram', ua: UA.iphoneInstagram, tipo: 'ios-app', mobile: true },
  { nome: 'Android Chrome', ua: UA.androidChrome, tipo: 'android', mobile: true },
  { nome: 'Android Instagram', ua: UA.androidInstagram, tipo: 'android', mobile: true },
  { nome: 'Mac Chrome', ua: UA.macChrome, tipo: 'desktop', mobile: false },
  { nome: 'Mac Safari', ua: UA.macSafari, tipo: 'desktop', mobile: false },
  { nome: 'Windows Chrome', ua: UA.windowsChrome, tipo: 'desktop', mobile: false },
];

async function preparar(page: Page) {
  const navegacoes: string[] = [];
  await page.context().route(BLOQUEIO, (r) => r.abort());
  await page.context().route(/wa\.me|whatsapp\.com/, (r) => { navegacoes.push(r.request().url()); return r.abort(); });
  await page.addInitScript(() => {
    const w = window as any;
    w.__registro = [];
    const foto = () => (w.dataLayer || []).filter((x: any) => x && x.event === 'whatsapp_click').length;
    w.__waNavegar = (url: string) => w.__registro.push({ via: 'location', url, eventos: foto() });
    w.__waAbrirAba = (url: string) => w.__registro.push({ via: 'aba', url, eventos: foto() });
    // Depois do handler do site: anota o href final e cancela a navegacao padrao.
    window.addEventListener('click', (e) => {
      const a = (e.target as Element)?.closest?.('a[data-wa]') as HTMLAnchorElement | null;
      if (!a) return;
      if (!e.defaultPrevented) w.__registro.push({ via: 'href', url: a.href, eventos: foto() });
      e.preventDefault();
    });
    new MutationObserver((ms) => {
      for (const m of ms) for (const n of Array.from(m.addedNodes)) {
        if ((n as HTMLElement).tagName === 'IFRAME') w.__registro.push({ via: 'iframe', url: (n as HTMLIFrameElement).src, eventos: foto() });
      }
    }).observe(document, { childList: true, subtree: true });
  });
  return navegacoes;
}

const registro = (page: Page) => page.evaluate(() => (window as any).__registro as { via: string; url: string; eventos: number }[]);
const cliques = (page: Page) => page.evaluate(() => ((window as any).dataLayer || []).filter((x: any) => x && x.event === 'whatsapp_click'));

function textoDe(url: string): string {
  if (url.startsWith('intent://')) return decodeURIComponent(url.split('#')[0].split('text=')[1]);
  return new URL(url).searchParams.get('text') || '';
}

for (const c of casos) {
  test.describe(c.nome, () => {
    test.use({ userAgent: c.ua, viewport: c.mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }, hasTouch: c.mobile, isMobile: c.mobile && !c.ua.includes('Macintosh') });

    if (c.tipo === 'desktop') {
      test('sem painel; reserva wa.me em nova aba so quando a pagina nao perde o foco', async ({ page }) => {
        await preparar(page);
        await page.goto('/');
        expect(await page.locator('#wa-painel').count()).toBe(0);
        const botao = page.locator('a[data-cta-id="floating_button"]');

        // App nao abriu: a pagina segue com foco e a reserva sai em nova aba depois da espera.
        await botao.click();
        await page.waitForTimeout(1800);
        let reg = await registro(page);
        expect(reg.map((r) => r.via)).toEqual(['iframe', 'aba']);
        expect(reg[1].url.startsWith(`https://wa.me/${NUMERO}?text=`)).toBe(true);
        expect(textoDe(reg[1].url)).toBe(textoDe(reg[0].url));
        expect(codigoDe(textoDe(reg[1].url))).toMatch(REGEX_CODIGO);

        // App abriu: a pagina perde o foco e nenhuma aba de reserva e aberta.
        await botao.click();
        await page.evaluate(() => window.dispatchEvent(new Event('blur')));
        await page.waitForTimeout(1800);
        reg = await registro(page);
        expect(reg.map((r) => r.via)).toEqual(['iframe', 'aba', 'iframe']);
        expect(await cliques(page)).toHaveLength(2);
      });
    }

    test('esquema, codigo, evento e mesmo NNNNN em 2 cliques', async ({ page }) => {
      const navegacoes = await preparar(page);
      await page.goto('/?utm_source=google&utm_medium=cpc&utm_campaign=teste&gclid=abc');
      const botao = page.locator('a[data-cta-id="floating_button"]');
      const urlInicial = page.url();

      await botao.click();
      // No computador, o blur simula o app abrindo e evita a reserva.
      const appAbriu = () => c.tipo === 'desktop' ? page.evaluate(() => window.dispatchEvent(new Event('blur'))) : Promise.resolve();
      await appAbriu();
      await botao.click();
      await appAbriu();
      if (c.tipo === 'desktop') await page.waitForTimeout(1800);

      const reg = await registro(page);
      expect(reg).toHaveLength(2);
      const evs = await cliques(page);
      expect(evs).toHaveLength(2);

      const via = { android: 'location', ios: 'href', 'ios-app': 'location', desktop: 'iframe' }[c.tipo];
      const prefixo = {
        android: `intent://send?phone=${NUMERO}&text=`,
        ios: `https://wa.me/${NUMERO}?text=`,
        'ios-app': `whatsapp://send?phone=${NUMERO}&text=`,
        desktop: `whatsapp://send?phone=${NUMERO}&text=`,
      }[c.tipo];
      const codigos: string[] = [];
      reg.forEach((r, i) => {
        expect(r.via).toBe(via);
        expect(r.url.startsWith(prefixo)).toBe(true);
        if (c.tipo === 'android') {
          expect(r.url).toContain('#Intent;scheme=whatsapp;S.browser_fallback_url=');
          expect(r.url).toContain(encodeURIComponent(`https://wa.me/${NUMERO}?text=`));
          const reserva = decodeURIComponent(r.url.split('S.browser_fallback_url=')[1].split(';end')[0]);
          expect(codigoDe(new URL(reserva).searchParams.get('text') || '')).toBe(codigoDe(textoDe(r.url)));
        }
        // O evento ja estava no dataLayer quando a navegacao saiu.
        expect(r.eventos).toBe(i + 1);
        const cod = codigoDe(textoDe(r.url));
        expect(cod).not.toBeNull();
        expect(cod!).toMatch(REGEX_CODIGO);
        codigos.push(cod!);
      });
      expect(codigos[0]).toBe(codigos[1]);
      expect(codigos[0].startsWith('[G-')).toBe(true);

      for (const ev of evs) {
        for (const k of ['cta_id', 'page_path', 'origem', 'pagina', 'codigo_lead', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid_present']) {
          expect(Object.keys(ev)).toContain(k);
        }
        expect(ev.cta_id).toBe('floating_button');
        expect(ev.page_path).toBe('/');
        expect(ev.origem).toBe('G');
        expect(ev.codigo_lead).toBe(codigos[0]);
        expect(ev.utm_source).toBe('google');
        expect(ev.gclid_present).toBe(true);
      }

      expect(page.url()).toBe(urlInicial);
      expect(navegacoes.filter((u) => u.includes('web.whatsapp.com'))).toHaveLength(0);
    });
  });
}

test('href estatico sem codigo e nenhum link para web.whatsapp.com', async ({ page }) => {
  await page.context().route(BLOQUEIO, (r) => r.abort());
  for (const caminho of ['/', '/contato/']) {
    const resp = await page.goto(caminho);
    if (!resp || resp.status() >= 400) continue;
    const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href') || ''));
    expect(hrefs.filter((h) => h.includes('web.whatsapp.com'))).toHaveLength(0);
    const wa = await page.$$eval('a[data-wa]', (as) => as.map((a) => a.getAttribute('href') || ''));
    expect(wa.length).toBeGreaterThan(0);
    for (const h of wa) {
      expect(h.startsWith(`https://wa.me/${NUMERO}?text=`)).toBe(true);
      expect(decodeURIComponent(h)).not.toContain('Código:');
      expect(decodificar(decodeURIComponent(h))).toBeNull();
    }
  }
  const html = await page.content();
  expect(html).not.toContain('web.whatsapp.com');
});

test('/teste-codigo: noindex, sem data-wa, abre com codigo invisivel e decodifica', async ({ page }) => {
  const navegacoes = await preparar(page);
  await page.goto('/teste-codigo');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(await page.locator('[data-wa]').count()).toBe(0);
  await expect(page.locator('#codigo-teste')).toHaveText('T-TEST-00001');
  const previa = (await page.locator('#previa').textContent()) || '';
  expect(previa.startsWith(BASE)).toBe(true);
  expect(decodificar(previa)).toBe('T-TEST-00001');
  await page.fill('#recebida', previa);
  await page.click('#decodificar');
  await expect(page.locator('#resultado')).toHaveText('Código recuperado: T-TEST-00001');
  await expect(page.locator('#contagem')).toHaveText('Caracteres invisíveis achados: 50');
  await page.fill('#recebida', 'Olá, sem nada');
  await page.click('#decodificar');
  await expect(page.locator('#resultado')).toHaveText('código não encontrado');
  expect(await cliques(page)).toHaveLength(0);
  void navegacoes;
});
