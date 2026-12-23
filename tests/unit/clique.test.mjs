// Testes unitarios da validacao do clique guardado (T20). Compila src/lib/clique-validacao.ts com esbuild.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
let V;

before(async () => {
  const saida = join(mkdtempSync(join(tmpdir(), 'clique-')), 'clique.mjs');
  buildSync({ entryPoints: [join(raiz, 'src/lib/clique-validacao.ts')], bundle: true, format: 'esm', outfile: saida, platform: 'neutral', logLevel: 'error' });
  V = await import(pathToFileURL(saida).href);
});

const base = () => ({ codigo_lead: '[G-FFS-12345]', cta_id: 'cta_hero', gclid: 'abc', fbclid: 'f', fbp: 'fb.1', fbc: 'fb.1.x', utm_source: 'google' });

test('valida e mantem so chaves da lista branca', () => {
  const r = V.validarClique({ ...base(), ip: '1.2.3.4', user_agent: 'x', texto: 'livre' }, 'BR');
  assert.equal(r.codigo_lead, '[G-FFS-12345]');
  assert.equal(r.gclid, 'abc');
  assert.equal(r.pais, 'BR');
  assert.equal(r.ip, undefined);
  assert.equal(r.user_agent, undefined);
  assert.equal(r.texto, undefined);
});

test('codigo invalido devolve null', () => {
  for (const c of ['G-FFS-12345', '[X-FFS-12345]', '[G-F-12345]', '[G-FFS-1234]', '[g-ffs-12345]', undefined, 123]) {
    assert.equal(V.validarClique({ ...base(), codigo_lead: c }, 'BR'), null, String(c));
  }
  assert.equal(V.validarClique(null), null);
  assert.equal(V.validarClique([]), null);
});

test('truncamento por campo', () => {
  const r = V.validarClique({ ...base(), cta_id: 'a'.repeat(100), page_path: 'p'.repeat(400), utm_term: 'u'.repeat(250), fbp: 'b'.repeat(150), fbc: 'c'.repeat(500) }, 'BR');
  assert.equal(r.cta_id.length, 60);
  assert.equal(r.page_path.length, 300);
  assert.equal(r.utm_term.length, 200);
  assert.equal(r.fbp.length, 100);
  assert.equal(r.fbc.length, 400);
});

test('pais da lista sem consentimento zera os IDs de anuncio', () => {
  const r = V.validarClique({ ...base(), consentimento: { ad_user_data: 'denied' } }, 'PT');
  for (const k of ['gclid', 'gbraid', 'wbraid', 'fbclid', 'fbp', 'fbc']) assert.equal(r[k], undefined, k);
  assert.equal(r.utm_source, 'google');
  const s = V.validarClique(base(), 'de');
  assert.equal(s.gclid, undefined);
});

test('pais da lista com ad_user_data granted mantem os IDs', () => {
  const r = V.validarClique({ ...base(), consentimento: { ad_user_data: 'granted', fonte: 'banner' } }, 'PT');
  assert.equal(r.gclid, 'abc');
  assert.equal(r.fbc, 'fb.1.x');
  assert.equal(r.consentimento.fonte, 'banner');
});

test('pais fora da lista mantem os IDs', () => {
  assert.equal(V.validarClique(base(), 'BR').gclid, 'abc');
});

test('sem header de pais falha fechada: descarta os IDs', () => {
  assert.equal(V.validarClique(base()).gclid, undefined);
  const r = V.validarClique(base(), 'XYZ');
  assert.equal(r.pais, undefined);
  assert.equal(r.fbclid, undefined);
  assert.equal(r.utm_source, 'google');
  assert.equal(V.validarClique({ ...base(), consentimento: { ad_user_data: 'granted' } }).gclid, 'abc');
});

test('origem: so o site e os previews do time', () => {
  for (const o of ['https://www.transgeneros.com.br', 'https://transgeneros.com.br', 'https://site-transgeneros.vercel.app', 'https://site-transgeneros-abc123-atem2.vercel.app', 'https://site-transgeneros-git-t22b-atem2.vercel.app']) {
    assert.equal(V.origemPermitida(o, undefined), true, o);
  }
  assert.equal(V.origemPermitida(undefined, 'https://www.transgeneros.com.br/contato?x=1'), true);
  for (const o of ['https://evil.com', 'https://transgeneros.com.br.evil.com', 'https://site-transgeneros-x-outro.vercel.app', 'https://outro-atem2.vercel.app', 'http://www.transgeneros.com.br', 'null', '']) {
    assert.equal(V.origemPermitida(o, undefined), false, o);
  }
  assert.equal(V.origemPermitida(undefined, undefined), false);
  assert.equal(V.origemPermitida('https://evil.com', 'https://www.transgeneros.com.br/'), false);
});

test('lerCorpo aceita texto e json e recusa acima de 4096 bytes', () => {
  assert.deepEqual(V.lerCorpo('{"a":1}'), { a: 1 });
  assert.deepEqual(V.lerCorpo({ a: 1 }), { a: 1 });
  assert.equal(V.lerCorpo('nao json'), null);
  assert.equal(V.lerCorpo(JSON.stringify({ a: 'x'.repeat(5000) })), null);
  assert.equal(V.lerCorpo({ a: 'x'.repeat(5000) }), null);
});
