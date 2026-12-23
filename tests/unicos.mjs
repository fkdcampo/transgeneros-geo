// Verifica titulo e descricao unicos por idioma em src/content. Duplicado e erro; tamanho acima do limite e aviso.
// I1: vale para os N idiomas de src/i18n/idiomas.ts; nos idiomas com prefixo, a rota tem de comecar pelo prefixo
// (as landings de pais ficam na raiz e nao entram nessa regra).
import fs from 'node:fs';
import path from 'node:path';
import { IDIOMAS } from './../src/i18n/idiomas.ts';

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../src/content');
const arquivos = [];
(function andar(d) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (fs.statSync(p).isDirectory()) andar(p); else if (/\.(md|ya?ml)$/.test(n)) arquivos.push(p); } })(raiz);

// Leitor simples de campos de primeiro nivel (frontmatter ou YAML).
function campos(arq) {
  let txt = fs.readFileSync(arq, 'utf8');
  if (arq.endsWith('.md')) { const m = txt.match(/^---\n([\s\S]*?)\n---/); if (!m) return {}; txt = m[1]; }
  const out = {};
  for (const l of txt.split('\n')) {
    const m = l.match(/^(idioma|titulo|descricao|rascunho|rota|layout):\s*(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return out;
}

const vistos = {}; let erros = 0; let avisos = 0; const porIdioma = {};
for (const arq of arquivos) {
  const c = campos(arq);
  if (!c.titulo && !c.descricao) continue;
  const rel = path.relative(raiz, arq); const lang = c.idioma || '?';
  porIdioma[lang] = (porIdioma[lang] || 0) + 1;
  const def = IDIOMAS.find((d) => d.codigo === lang);
  if (def?.prefixo && c.rota && c.layout !== 'landing' && c.rota !== def.prefixo && !c.rota.startsWith(def.prefixo + '/')) { erros++; console.log(`ERRO ${rel}: rota ${c.rota} fora do prefixo ${def.prefixo} (${lang})`); }
  for (const [campo, limite] of [['titulo', 60], ['descricao', 155]]) {
    const v = c[campo]; if (!v) continue;
    if (v.length > limite) { avisos++; console.log(`AVISO ${rel}: ${campo} com ${v.length} caracteres (limite ${limite})`); }
    const k = `${lang}|${campo}|${v.toLowerCase()}`;
    if (vistos[k]) { erros++; console.log(`ERRO ${rel}: ${campo} duplicado com ${vistos[k]} (${lang})`); } else vistos[k] = rel;
  }
}
console.log(`\n${arquivos.length} arquivos, ${erros} erros, ${avisos} avisos`, porIdioma);
process.exit(erros ? 1 : 0);
