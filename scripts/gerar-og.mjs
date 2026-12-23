// T18: gera a imagem de compartilhamento padrão (public/og/padrao.jpg, 1200x630) com Playwright a partir de
// um template HTML da marca, sem claim, e os ícones (favicon.ico, apple-touch-icon, icon-192, icon-512, logo).
// Uso: node scripts/gerar-og.mjs
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const raiz = new URL('../', import.meta.url).pathname;
const logo = readFileSync(raiz + 'src/assets/marca/logo.png');
const fundo = '#101319'; // --color-background
const dourado = 'hsl(38 72% 50%)'; // --color-primary
const texto = 'hsl(220 10% 95%)'; // --color-foreground
const suave = 'hsl(220 10% 65%)'; // --color-muted-foreground
const fonte = (p) => readFileSync(raiz + 'node_modules/' + p).toString('base64');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Playfair; src: url(data:font/woff2;base64,${fonte('@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2')}) format('woff2'); font-weight: 400 900; }
@font-face { font-family: Inter; src: url(data:font/woff2;base64,${fonte('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
html, body { margin: 0; width: 1200px; height: 630px; background: ${fundo}; color: ${texto}; font-family: Inter, sans-serif; }
.c { box-sizing: border-box; width: 1200px; height: 630px; padding: 80px 90px; display: flex; align-items: center; gap: 70px;
  background: radial-gradient(circle at 85% 20%, hsl(38 72% 50% / 0.18), transparent 55%); border-bottom: 10px solid ${dourado}; }
img { width: 300px; height: 300px; }
h1 { font-family: Playfair, serif; font-weight: 600; font-size: 76px; line-height: 1.05; margin: 0; }
h1 span { color: ${dourado}; }
p { margin: 28px 0 0; font-size: 30px; color: ${suave}; }
</style></head><body><div class="c">
<img src="data:image/png;base64,${logo.toString('base64')}" alt="">
<div><h1>Transgender<br><span>Center Brazil</span></h1><p>Dr. Martins · Blumenau/SC</p></div>
</div></body></html>`;

mkdirSync(raiz + 'public/og', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: raiz + 'public/og/padrao.jpg', type: 'jpeg', quality: 88 });
await browser.close();

// Ícones a partir do logo, sobre o fundo da marca.
const icone = (n) => sharp(logo).resize(n, n, { fit: 'contain', background: fundo }).flatten({ background: fundo }).png().toBuffer();
writeFileSync(raiz + 'public/apple-touch-icon.png', await icone(180));
writeFileSync(raiz + 'public/icon-192.png', await icone(192));
writeFileSync(raiz + 'public/icon-512.png', await icone(512));
writeFileSync(raiz + 'public/logo.png', await sharp(logo).png().toBuffer());

// favicon.ico com PNGs 16, 32 e 48 embutidos.
const tamanhos = [16, 32, 48];
const pngs = await Promise.all(tamanhos.map(icone));
const cab = Buffer.alloc(6 + 16 * pngs.length);
cab.writeUInt16LE(0, 0); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(pngs.length, 4);
let off = cab.length;
pngs.forEach((b, i) => {
  const o = 6 + 16 * i;
  cab.writeUInt8(tamanhos[i], o); cab.writeUInt8(tamanhos[i], o + 1); cab.writeUInt8(0, o + 2); cab.writeUInt8(0, o + 3);
  cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(32, o + 6); cab.writeUInt32LE(b.length, o + 8); cab.writeUInt32LE(off, o + 12);
  off += b.length;
});
writeFileSync(raiz + 'public/favicon.ico', Buffer.concat([cab, ...pngs]));
console.log('OG e ícones gerados.');
