// Funções compartilhadas: leitura do CSV e montagem das regras de redirect.
import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';

export const WWW = 'www.transgeneros.com.br';
export const LEGADO = 'martinssurgicalinstitute.com.br';
export const CANONICO = 'https://www.transgeneros.com.br';

export function lerCsv(caminho) {
  return parse(readFileSync(caminho, 'utf8'), { columns: true, skip_empty_lines: true });
}

const escapar = (s) => s.replace(/[()[\]{}*+?:\\]/g, (c) => '\\' + c);

export function regraDe(linha) {
  const [caminho, query] = linha.origem.split('?');
  const regra = { source: caminho === '/' ? '/' : escapar(caminho) + '{/}?', destination: linha.destino, statusCode: 301 };
  if (query) {
    const [key, value] = query.split('=');
    regra.has = [{ type: 'query', key, value }];
  }
  return regra;
}

// Específica antes da geral: query primeiro, depois caminhos mais longos.
export function ordenar(regras) {
  return regras.sort((a, b) => (b.has ? 1 : 0) - (a.has ? 1 : 0) || b.source.length - a.source.length || a.source.localeCompare(b.source));
}

export function regrasDoHost(linhas, host) {
  return ordenar(linhas.filter((l) => l.host === host && l.tipo === '301').map(regraDe));
}

export const regraFinalLegado = { source: '/:path*', destination: CANONICO + '/:path*', statusCode: 301 };
