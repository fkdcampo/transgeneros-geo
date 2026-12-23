import { test, expect } from '@playwright/test';

for (const rota of ['/publicacoes', '/it/pubblicazioni']) {
  test.describe(`T19 ${rota}`, () => {
    test('2 artigos, 2 livros e links de DOI e PubMed', async ({ page }) => {
      await page.goto(rota);
      await expect(page.locator('[data-publicacao="artigo"]')).toHaveCount(2);
      await expect(page.locator('[data-publicacao="livro"]')).toHaveCount(2);
      await expect(page.locator('#artigos a[href="https://doi.org/10.1590/0100-6991e-2026000126"]')).toHaveCount(1);
      await expect(page.locator('#artigos a[href="https://pubmed.ncbi.nlm.nih.gov/42524918/"]')).toHaveCount(1);
      await expect(page.locator('[data-rotulo]')).toHaveCount(2);
    });

    test('imprensa só com publicado: true', async ({ page }) => {
      await page.goto(rota);
      const itens = page.locator('#imprensa [data-imprensa]');
      await expect(itens).toHaveCount(1);
      await expect(itens.first()).toContainText('NSC Total');
      for (const fora of ['veja.abril', 'metropoles.com', 'batimes', 'g1.globo', 'gemeas-mudanca']) {
        await expect(page.locator(`a[href*="${fora}"]`)).toHaveCount(0);
      }
      const corpo = (await page.locator('main, body').first().innerText()).toLowerCase();
      for (const termo of ['primeir', 'pioneir', 'referência mundial', 'especialista', 'cirurgião plástico', 'não há publica']) {
        expect(corpo).not.toContain(termo);
      }
    });
  });
}
