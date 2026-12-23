#!/usr/bin/env node
// Compara o site novo com as capturas do backup do Lovable, lado a lado.
// Uso: node scripts/comparar-visual.mjs [--base http://localhost:PORTA] [rota ...]
// Sem rotas, usa todas as capturas de screenshots/desktop do backup.
// Saida: docs/qa/visual/<desktop|mobile>/<nome>.png, index.html e resumo.json.
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const BACKUP = process.env.LOVABLE_BACKUP || path.join(os.homedir(), '.atem/exports/transgender/site-v2/backup-lovable');
const SAIDA = path.resolve('docs/qa/visual');
const VIEWPORTS = [
  { nome: 'desktop', width: 1440, height: 900 },
  { nome: 'mobile', width: 390, height: 844 },
];
const ALTURA_MAX = 16000; // corta paginas muito longas para a composicao nao estourar
const ESPERA_RECURSO = 8000; // C7a: no maximo 8 s por imagem lazy ou fonte
const LIMITE_ROTA = 90000; // C7a: tempo-limite por rota; estourou, vira erro e segue
const comLimite = (prom, ms, msg) => Promise.race([prom, new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms))]);

const args = process.argv.slice(2);
let base = 'http://localhost:4321';
const rotasArg = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--base') base = args[++i];
  else rotasArg.push(args[i]);
}
base = base.replace(/\/$/, '');

const nomeParaRota = (n) => (n === 'index' ? '/' : '/' + n.split('__').join('/'));
const rotaParaNome = (r) => {
  const limpa = r.replace(/^\/+|\/+$/g, '');
  return limpa === '' ? 'index' : limpa.split('/').join('__');
};

let rotas = rotasArg;
if (rotas.length === 0) {
  rotas = fs.readdirSync(path.join(BACKUP, 'screenshots/desktop'))
    .filter((f) => f.endsWith('.png'))
    .map((f) => nomeParaRota(f.replace(/\.png$/, '')));
}

function rotulo(texto, largura) {
  const svg = `<svg width="${largura}" height="48" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="#111"/>
    <text x="16" y="32" font-family="Arial, sans-serif" font-size="22" fill="#fff">${texto.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function prepararImagem(buf, largura) {
  const img = sharp(buf).resize({ width: largura });
  const meta = await sharp(await img.png().toBuffer()).metadata();
  const altura = Math.min(meta.height, ALTURA_MAX);
  return sharp(buf).resize({ width: largura }).extract({ left: 0, top: 0, width: largura, height: altura }).png().toBuffer();
}

// C7a: % so da primeira dobra (topo de cada lado, altura do viewport). Mede semelhanca, sem o efeito
// do deslocamento vertical que domina o % da pagina inteira.
async function diferencaDobra(a, b, largura, alturaDobra) {
  const [ma, mb] = await Promise.all([sharp(a).metadata(), sharp(b).metadata()]);
  const altura = Math.min(alturaDobra, ma.height, mb.height);
  const cortar = (x) => sharp(x).extract({ left: 0, top: 0, width: largura, height: altura }).removeAlpha().raw().toBuffer();
  const [ra, rb] = await Promise.all([cortar(a), cortar(b)]);
  let dif = 0;
  for (let i = 0; i < ra.length; i += 3) {
    if (Math.abs(ra[i] - rb[i]) + Math.abs(ra[i + 1] - rb[i + 1]) + Math.abs(ra[i + 2] - rb[i + 2]) > 48) dif++;
  }
  return Number(((dif / (largura * altura)) * 100).toFixed(2));
}

async function diferenca(a, b, largura) {
  // Redimensiona as duas para a menor altura comum e compara pixel a pixel.
  const [ma, mb] = await Promise.all([sharp(a).metadata(), sharp(b).metadata()]);
  const altura = Math.min(ma.height, mb.height);
  const cortar = (x) => sharp(x).extract({ left: 0, top: 0, width: largura, height: altura }).removeAlpha().raw().toBuffer();
  const [ra, rb] = await Promise.all([cortar(a), cortar(b)]);
  let dif = 0;
  const total = largura * altura;
  for (let i = 0; i < ra.length; i += 3) {
    const d = Math.abs(ra[i] - rb[i]) + Math.abs(ra[i + 1] - rb[i + 1]) + Math.abs(ra[i + 2] - rb[i + 2]);
    if (d > 48) dif++;
  }
  return { pct: Number(((dif / total) * 100).toFixed(2)), altura_comparada: altura, altura_lovable: ma.height, altura_novo: mb.height };
}

async function capturar(page, url) {
  await page.goto(url, { waitUntil: 'load' });
  const botao = page.locator('#banner-consentimento [data-consentimento="recusar"], #banner-consentimento [data-consentimento="aceitar"]').first();
  if (await botao.isVisible().catch(() => false)) await botao.click();
  await page.evaluate(async (espera) => {
    const ate = (p) => Promise.race([p, new Promise((r) => setTimeout(r, espera))]);
    await ate(document.fonts.ready);
    const passo = window.innerHeight / 2;
    for (let y = 0; y < document.body.scrollHeight; y += passo) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    await ate(Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))));
  }, ESPERA_RECURSO);
  // Header fixo ou sticky só sai certo na página inteira com a rolagem parada no topo:
  // desliga rolagem suave, transições e animações de entrada, e espera o scrollY zerar.
  await page.addStyleTag({ content: `html { scroll-behavior: auto !important; }
    *, *::before, *::after { transition: none !important; animation-duration: 0s !important; animation-delay: 0s !important; }` });
  await page.evaluate(async () => {
    for (let i = 0; i < 40 && window.scrollY !== 0; i++) {
      document.documentElement.scrollTop = 0;
      window.scrollTo({ top: 0, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 50));
    }
  });
  // Na captura de página inteira o Chromium desloca elementos fixed/sticky do topo; ancora no documento.
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if ((cs.position === 'fixed' || cs.position === 'sticky') && parseFloat(cs.top) === 0 && el.getBoundingClientRect().top <= 0) {
        el.style.setProperty('position', 'absolute', 'important');
        el.style.setProperty('top', '0px', 'important');
      }
    }
  });
  // C7a: o Lovable foi capturado com o vídeo parado; aqui todo <video> com autoplay é pausado e escondido,
  // e no lugar entra o pôster (se houver), para o quadro não variar entre rodadas.
  await page.evaluate(() => {
    for (const v of document.querySelectorAll('video')) {
      if (!v.autoplay && !v.hasAttribute('autoplay')) continue;
      v.pause();
      if (v.poster) {
        const img = document.createElement('img');
        img.src = v.poster; img.className = v.className; img.alt = '';
        v.before(img);
      }
      v.style.setProperty('visibility', 'hidden', 'important');
    }
  });
  console.log('  scrollY antes da captura:', await page.evaluate(() => window.scrollY));
  await page.waitForTimeout(400);
  return page.screenshot({ fullPage: true, animations: 'disabled' });
}

const browser = await chromium.launch();
// Mantem as rotas de rodadas anteriores para o indice listar todas.
const anterior = (() => { try { return JSON.parse(fs.readFileSync(path.join(SAIDA, 'resumo.json'), 'utf8')).rotas; } catch { return {}; } })();
const resumo = { gerado_em: new Date().toISOString(), base, rotas: anterior };
for (const r of rotas) resumo.rotas[r] = {};
try {
  for (const vp of VIEWPORTS) {
    fs.mkdirSync(path.join(SAIDA, vp.nome), { recursive: true });
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
    for (const rota of rotas) {
      const page = await ctx.newPage();
      const nome = rotaParaNome(rota);
      const arqLovable = path.join(BACKUP, 'screenshots', vp.nome, nome + '.png');
      const reg = (resumo.rotas[rota] ??= {});
      if (!fs.existsSync(arqLovable)) { reg[vp.nome] = { erro: 'sem captura no backup' }; continue; }
      try {
        const novo = await prepararImagem(await comLimite(capturar(page, base + rota), LIMITE_ROTA, 'tempo-limite de 90 s'), vp.width);
        const lov = await prepararImagem(fs.readFileSync(arqLovable), vp.width);
        const [mL, mN] = await Promise.all([sharp(lov).metadata(), sharp(novo).metadata()]);
        const gap = 24;
        const alturaTotal = 48 + Math.max(mL.height, mN.height);
        const larguraTotal = vp.width * 2 + gap;
        await sharp({ create: { width: larguraTotal, height: alturaTotal, channels: 3, background: '#444' } })
          .composite([
            { input: await rotulo(`Lovable ${rota} (${vp.nome})`, vp.width), left: 0, top: 0 },
            { input: await rotulo(`Site novo ${rota} (${vp.nome})`, vp.width), left: vp.width + gap, top: 0 },
            { input: lov, left: 0, top: 48 },
            { input: novo, left: vp.width + gap, top: 48 },
          ])
          .png({ compressionLevel: 9 })
          .toFile(path.join(SAIDA, vp.nome, nome + '.png'));
        reg[vp.nome] = await diferenca(lov, novo, vp.width);
        reg[vp.nome].pct_dobra = await diferencaDobra(lov, novo, vp.width, vp.height);
        console.log(`${vp.nome} ${rota}: ${reg[vp.nome].pct}% diferente, primeira dobra ${reg[vp.nome].pct_dobra}%`);
      } catch (e) {
        reg[vp.nome] = { erro: String(e.message || e).slice(0, 200) };
        console.error(`${vp.nome} ${rota}: erro ${reg[vp.nome].erro}`);
      } finally {
        await page.close().catch(() => {});
      }
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}

fs.writeFileSync(path.join(SAIDA, 'resumo.json'), JSON.stringify(resumo, null, 2) + '\n');
const linhas = Object.entries(resumo.rotas).map(([rota, r]) => {
  const nome = rotaParaNome(rota);
  const cel = (vp) => (r[vp]?.pct !== undefined ? `<a href="${vp}/${nome}.png">${r[vp].pct}%</a>` : (r[vp]?.erro ? `erro: ${r[vp].erro}` : ''));
  const dobra = (vp) => (r[vp]?.pct_dobra !== undefined ? `${r[vp].pct_dobra}%` : '');
  return `<tr><td>${rota}</td><td>${cel('desktop')}</td><td>${dobra('desktop')}</td><td>${cel('mobile')}</td><td>${dobra('mobile')}</td></tr>`;
});
fs.writeFileSync(path.join(SAIDA, 'index.html'), `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Comparação visual Lovable x site novo</title>
<style>body{font-family:system-ui;background:#111;color:#eee;padding:2rem}a{color:#e2ad50}td,th{padding:.3rem 1rem;border-bottom:1px solid #333;text-align:left}</style>
<h1>Comparação visual Lovable x site novo</h1><p>Gerado em ${resumo.gerado_em} contra ${base}. Página: % de pixels diferentes na menor altura comum (sobe com qualquer deslocamento vertical). Dobra: % só da primeira dobra (1440x900 e 390x844), que mede a semelhança do topo.</p>
<table><tr><th>Rota</th><th>Desktop 1440 página</th><th>Desktop dobra</th><th>Mobile 390 página</th><th>Mobile dobra</th></tr>${linhas.join('\n')}</table></html>\n`);
console.log(`Pronto: ${path.relative(process.cwd(), SAIDA)}/index.html`);
