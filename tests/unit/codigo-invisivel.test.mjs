// Testes do codigo de rastreio invisivel (src/lib/codigo-invisivel.ts). Compila com esbuild.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
let I;
let C;

before(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'invisivel-'));
  const op = { bundle: true, format: 'esm', platform: 'neutral', logLevel: 'error' };
  buildSync({ ...op, entryPoints: [join(raiz, 'src/lib/codigo-invisivel.ts')], outfile: join(dir, 'i.mjs') });
  buildSync({ ...op, entryPoints: [join(raiz, 'src/config/medicao.ts')], outfile: join(dir, 'c.mjs') });
  I = await import(pathToFileURL(join(dir, 'i.mjs')).href);
  C = await import(pathToFileURL(join(dir, 'c.mjs')).href);
});

const VISIVEL = /[\p{L}\p{N}\p{P}\p{S} ]/u;

function todosCodigos() {
  const pags = [...new Set([...C.MAPA_PAG.map(([, p]) => p), C.PAG_HOME, C.PAG_FALLBACK, 'AB', 'ABCDE'])];
  const nums = ['10000', '61220', '99999', '00001', '54321'];
  const lista = [];
  for (const o of ['G', 'M', 'O']) for (const p of pags) for (const n of nums) {
    lista.push(`[${o}-${p}-${n}]`, `${o}-${p}-${n}`);
  }
  return lista;
}

test('ida e volta em todos os formatos de codigo', () => {
  for (const c of [...todosCodigos(), 'T-TEST-00001']) {
    const inv = I.codificar(c);
    assert.equal(inv.length, c.length * 4 + 2, c);
    assert.equal(I.decodificar(inv), c, c);
    assert.ok(c.match(C.REGEX_CODIGO) || !c.startsWith('['), c);
  }
});

test('codificado nao tem caractere visivel', () => {
  for (const c of todosCodigos()) {
    const inv = I.codificar(c);
    assert.doesNotMatch(inv, VISIVEL, c);
    assert.doesNotMatch(inv, /\s/u, c);
  }
});

test('em qualquer posicao, com emojis e quebras de linha', () => {
  const c = '[O-HOME-61220]';
  const inv = I.codificar(c);
  const base = 'Olá, vim do site 🏳️‍⚧️ e gostaria\nde saber mais 👩🏽‍⚕️.';
  assert.equal(I.decodificar(base + inv), c);
  assert.equal(I.decodificar(inv + base), c);
  assert.equal(I.decodificar('Oi 😀\n\n' + inv + '\nfim 🎉'), c);
  assert.equal(I.decodificar('linha 1\r\nlinha 2' + inv + '\r\n'), c);
});

test('tolera outros caracteres de largura zero espalhados', () => {
  const c = '[M-FFS-12345]';
  const inv = I.codificar(c);
  const sujo = [...inv].map((ch, i) => (i % 3 === 0 ? ch + '﻿‎' : ch + '­')).join('');
  assert.equal(I.decodificar('Olá‎ 🙂' + sujo + '﻿'), c);
  // Emoji com ZWJ (U+200D) fora do trecho delimitado nao atrapalha.
  assert.equal(I.decodificar('👨‍👩‍👧' + inv + '👨‍👩‍👧'), c);
});

test('texto sem codigo devolve null', () => {
  for (const t of ['', 'Olá, vim do site.', 'Código: [O-HOME-61220]', '👨‍👩‍👧 ​‌‍⁠', '⁢​‌', '⁢⁣', null, undefined]) {
    assert.equal(I.decodificar(t), null, JSON.stringify(t));
  }
});

test('contagem de invisiveis e rejeicao de nao ASCII', () => {
  assert.equal(I.contarInvisiveis('Oi' + I.codificar('T-TEST-00001')), 50);
  assert.throws(() => I.codificar('ç'));
});

test('encodeURIComponent preserva os caracteres', () => {
  const msg = 'Olá' + I.codificar('[G-HOME-12345]');
  const urls = [
    `https://wa.me/1?text=${encodeURIComponent(msg)}`,
    `whatsapp://send?phone=1&text=${encodeURIComponent(msg)}`,
  ];
  for (const u of urls) assert.equal(I.decodificar(decodeURIComponent(u.split('text=')[1])), '[G-HOME-12345]');
  const intent = `intent://send?phone=1&text=${encodeURIComponent(msg)}#Intent;scheme=whatsapp;S.browser_fallback_url=${encodeURIComponent(urls[0])};end`;
  assert.equal(I.decodificar(decodeURIComponent(intent.split('#')[0].split('text=')[1])), '[G-HOME-12345]');
  const reserva = decodeURIComponent(intent.split('S.browser_fallback_url=')[1].split(';end')[0]);
  assert.equal(I.decodificar(new URL(reserva).searchParams.get('text')), '[G-HOME-12345]');
});

test('script de terminal decodifica pelo argumento e pelo stdin', async () => {
  const { spawnSync } = await import('node:child_process');
  const script = join(raiz, 'scripts/decodificar-codigo.mjs');
  const msg = 'Olá 🙂\n' + I.codificar('[O-HOME-61220]');
  const arg = spawnSync(process.execPath, [script, msg], { encoding: 'utf8' });
  assert.equal(arg.stdout.trim(), '[O-HOME-61220]');
  const sin = spawnSync(process.execPath, [script], { input: msg, encoding: 'utf8' });
  assert.equal(sin.stdout.trim(), '[O-HOME-61220]');
  const nada = spawnSync(process.execPath, [script, 'sem código'], { encoding: 'utf8' });
  assert.equal(nada.status, 1);
});
