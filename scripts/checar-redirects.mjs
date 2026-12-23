// Uso: node scripts/checar-redirects.mjs <baseUrl> [--legado]
// Requisita cada origem do CSV sem seguir redirect e confere status e Location.
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerCsv, WWW, LEGADO, CANONICO } from './lib-redirects.mjs';

const [base, flag] = process.argv.slice(2);
if (!base) { console.error('uso: node scripts/checar-redirects.mjs <baseUrl> [--legado]'); process.exit(2); }
const legado = flag === '--legado';
const host = legado ? LEGADO : WWW;
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const linhas = lerCsv(join(raiz, 'docs/migracao/mapa-urls.csv')).filter((l) => l.host === host);

function esperado(l) {
  if (l.tipo === 'manter') return { status: [200], location: null };
  if (l.tipo === '301') return { status: [301, 308], location: l.destino };
  if (legado) return { status: [301, 308], location: CANONICO + l.origem };
  return { status: [404], location: null };
}

const normalizar = (loc) => (loc ? new URL(loc, base).toString().replace(/\/$/, '') : '');
let falhas = 0;
const tabela = [];
for (const l of linhas) {
  const e = esperado(l);
  let status = 0, loc = '';
  try {
    const r = await fetch(new URL(l.origem, base), { redirect: 'manual' });
    status = r.status; loc = r.headers.get('location') || '';
  } catch (err) { loc = 'erro: ' + err.message; }
  let ok = e.status.includes(status);
  // O Vercel repassa a query da origem ao destino (/?p=118 vira /sobre?p=118): compara sem ela.
  const semQueryDaOrigem = (u) => { const q = l.origem.split('?')[1]; return q ? u.replace('?' + q, '') : u; };
  if (ok && e.location) ok = normalizar(semQueryDaOrigem(loc)) === normalizar(e.location);
  if (!ok) falhas++;
  tabela.push({ ok: ok ? 'ok' : 'FALHA', origem: l.origem, tipo: l.tipo, status, location: loc, esperado: `${e.status.join('/')} ${e.location || ''}`.trim() });
}
console.table(tabela);
console.log(`${linhas.length - falhas}/${linhas.length} ok`);
process.exit(falhas ? 1 : 0);
