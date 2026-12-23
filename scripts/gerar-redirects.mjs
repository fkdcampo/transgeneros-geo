// Lê docs/migracao/mapa-urls.csv (fonte única) e escreve os redirects dos dois projetos Vercel.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerCsv, regrasDoHost, regraFinalLegado, WWW, LEGADO } from './lib-redirects.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const linhas = lerCsv(join(raiz, 'docs/migracao/mapa-urls.csv'));

// (a) www: só a chave redirects muda
const caminhoVercel = join(raiz, 'vercel.json');
const vercel = JSON.parse(readFileSync(caminhoVercel, 'utf8'));
vercel.redirects = regrasDoHost(linhas, WWW);
writeFileSync(caminhoVercel, JSON.stringify(vercel, null, 2) + '\n');

// (b) legado: projeto separado
mkdirSync(join(raiz, 'legado'), { recursive: true });
const legado = {
  $schema: 'https://openapi.vercel.sh/vercel.json',
  redirects: [...regrasDoHost(linhas, LEGADO), regraFinalLegado],
};
writeFileSync(join(raiz, 'legado/vercel.json'), JSON.stringify(legado, null, 2) + '\n');
writeFileSync(join(raiz, 'legado/index.html'), '');

console.log(`www: ${vercel.redirects.length} redirects; legado: ${legado.redirects.length} redirects (com a regra final)`);
