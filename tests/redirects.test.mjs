import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { match, compile } from 'path-to-regexp';
import { lerCsv, WWW, LEGADO } from '../scripts/lib-redirects.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const linhas = lerCsv(join(raiz, 'docs/migracao/mapa-urls.csv'));
const ler = (p) => JSON.parse(readFileSync(join(raiz, p), 'utf8')).redirects;
const regras = { [WWW]: ler('vercel.json'), [LEGADO]: ler('legado/vercel.json') };

// Simula o Vercel: primeira regra cujo source e has casam.
function resolver(lista, origem) {
  const [caminho, qs] = origem.split('?');
  const q = new URLSearchParams(qs || '');
  for (const r of lista) {
    const m = match(r.source, { decode: decodeURIComponent })(caminho);
    if (!m) continue;
    if (r.has && !r.has.every((h) => h.type === 'query' && q.get(h.key) === h.value)) continue;
    const dest = r.destination.replace(/:path\*/, (m.params.path || []).join('/'));
    return { regra: r, destino: dest };
  }
  return null;
}

test('cada linha 301 tem regra que casa e resolve para o destino', () => {
  for (const l of linhas.filter((l) => l.tipo === '301')) {
    const r = resolver(regras[l.host], l.origem);
    assert.ok(r, `sem regra para ${l.host}${l.origem}`);
    assert.equal(r.destino, l.destino, `${l.host}${l.origem}`);
    assert.ok(!r.regra.source.startsWith('/:path'), `${l.origem} caiu na regra final`);
  }
});

test('origem com barra final também casa', () => {
  for (const l of linhas.filter((l) => l.tipo === '301' && l.origem !== '/' && !l.origem.includes('?'))) {
    assert.equal(resolver(regras[l.host], l.origem + '/')?.destino, l.destino, l.origem + '/');
  }
});

test('linhas manter e 404 de www não são redirecionadas', () => {
  for (const l of linhas.filter((l) => l.host === WWW && l.tipo !== '301')) {
    assert.equal(resolver(regras[WWW], l.origem), null, l.origem);
  }
});

test('legado sem regra cai no mesmo caminho em www', () => {
  for (const l of linhas.filter((l) => l.host === LEGADO && l.tipo === '404')) {
    assert.equal(resolver(regras[LEGADO], l.origem)?.destino, 'https://www.transgeneros.com.br' + l.origem.replace(/^\//, '/'));
  }
});

test('nenhuma linha manda para a home sem justificativa', () => {
  for (const l of linhas.filter((l) => l.tipo === '301' && /^(https:\/\/www\.transgeneros\.com\.br)?\/$/.test(l.destino))) {
    assert.ok(l.regra.trim().length > 10, `${l.host}${l.origem} vai para / sem justificativa`);
  }
});

test('tipos e fontes válidos', () => {
  for (const l of linhas) {
    assert.ok(['manter', '301', '404'].includes(l.tipo), l.origem);
    assert.ok(['sitemap', 'router', 'wayback', 'legado', 'vazio-200', 'tecnico'].includes(l.fonte), l.origem);
    assert.ok([WWW, LEGADO].includes(l.host), l.host);
  }
});
