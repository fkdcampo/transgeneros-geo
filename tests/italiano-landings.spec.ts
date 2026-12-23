// T17: páginas italianas e landings de país.
import { test, expect } from '@playwright/test';

const paresIt: [string, string][] = [
  ['/', '/it'], ['/contato', '/it/contatti'], ['/internacional', '/it/internazionale'],
  ['/procedimentos', '/it/interventi'], ['/procedimentos/feminizacao-facial', '/it/interventi/femminilizzazione-del-viso'],
  ['/dr-martins', '/it/dr-martins'], ['/nossa-equipe', '/it/il-nostro-team'], ['/indicacoes', '/it/professionisti-consigliati'],
];
const landings: [string, string][] = [
  ['/cirurgia-afirmacao-genero-portugal', 'pt-PT'], ['/chirurgia-affermazione-genere-italia', 'it'],
  ['/chirurgie-affirmation-genre-france', 'fr'], ['/cirugia-afirmacion-genero-espana', 'es'],
  ['/geschlechtsangleichung-deutschland', 'de'], ['/geschlechtsangleichung-schweiz', 'de-CH'],
  ['/gender-affirmation-surgery-england', 'en-GB'],
];

async function ctas(page: import('@playwright/test').Page) {
  return (await page.locator('main a[data-wa]').evaluateAll((els) => els.map((e) => e.getAttribute('data-cta-id')))).sort();
}

for (const [pt, it] of paresIt) {
  test(`${it}: lang it, interface e WhatsApp em italiano, mesmos cta_id de ${pt}`, async ({ page }) => {
    const r = await page.goto(it);
    expect(r?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await expect(page.locator('a[href="#conteudo"], .skip-link').first()).toHaveText(/Vai al contenuto/);
    const wa = page.locator('main a[data-wa]').first();
    if (await wa.count()) {
      await expect(wa).toHaveAttribute('data-idioma', 'it');
      const texto = decodeURIComponent(new URL((await wa.getAttribute('href'))!).searchParams.get('text') ?? '');
      expect(texto).not.toMatch(/Olá|gostaria/i);
    }
    await expect(page.locator('link[rel="alternate"][hreflang="pt-BR"]')).toHaveCount(1);
    await expect(page.locator('header details summary[aria-label="Lingua"]')).toHaveCount(1);
    const idsIt = await ctas(page);
    await page.goto(pt);
    expect(idsIt).toEqual(await ctas(page));
  });
}

for (const [rota, lang] of landings) {
  // L1: as landings ganham alternates quando a tradução com a mesma chave existe; o hreflang é recíproco
  // e usa o código real (pt-PT, en-GB, de-CH), conferido em tests/hreflang.mjs.
  test(`landing ${rota}: lang ${lang}, alternates com autorreferência quando há tradução`, async ({ page }) => {
    const r = await page.goto(rota);
    expect(r?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    const alts = await page.locator('link[rel="alternate"][hreflang]').count();
    if (alts > 0) await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveCount(1);
    await expect(page.locator('header details summary[aria-label]').filter({ hasNot: page.locator('.sr-only') })).toHaveCount(0);
  });
}
