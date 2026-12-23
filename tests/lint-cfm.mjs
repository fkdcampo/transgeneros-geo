// Lint CFM: procura termos proibidos. Uso: node tests/lint-cfm.mjs <pasta> [--idioma xx] [--permitir-confirmar]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const pasta = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--idioma');
const iIdx = args.indexOf('--idioma');
const idioma = iIdx >= 0 ? args[iIdx + 1] : null;
const permitirConfirmar = args.includes('--permitir-confirmar');
if (!pasta) { console.error('uso: node tests/lint-cfm.mjs <pasta> [--idioma xx] [--permitir-confirmar]'); process.exit(2); }

// Vogais com variações de acento, para casar com ou sem acento.
const acento = { a: '[aáàâãä]', e: '[eéèêë]', i: '[iíìîï]', o: '[oóòôõö]', u: '[uúùûü]', c: '[cç]', n: '[nñ]' };
// Expande letras fora de classes e escapes; dentro de [..] só acrescenta as variantes.
const flex = (s) => {
  const t = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  let out = ''; let classe = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === '\\') { out += ch + t[++i]; continue; }
    if (ch === '[') classe = true; else if (ch === ']') classe = false;
    const v = acento[ch.toLowerCase()];
    out += v ? (classe ? v.slice(1, -1) : v) : ch;
  }
  return out;
};

const termos = {
  pt: ['cirurgião plástico', 'cirurgiã plástica', 'especialista', 'especialidade', 'graduação em cirurgia plástica', 'bucomaxilofacial', 'CBCP', 'WPATH', 'Basileia', 'Basel', 'HBO', 'protagonista',
    'mais de 20 anos', 'mais de 11 anos', 'há 20 anos', 'anos de experiência',
    'maior preservação de sensibilidade', 'pioneir', 'primeir[oa] (do|da|no|na) (brasil|país|mundo|américa)', 'o primeiro', 'a primeira',
    'referência (mundial|internacional|nacional)', 'o melhor', 'a melhor', 'os melhores', 'garant\\w* (de )?(resultado|sucesso)', 'remodelação de costelas',
    'coming soon', 'não há publicações'],
  en: ['plastic surgeon', 'plastic surgery', 'specialist', 'unparalleled', 'superior results', 'faster recovery', 'pioneer', 'first in', 'world-renowned', 'leading', 'the best', 'more than 20 years', 'over 20 years', 'no scientific articles published yet',
    // I1: equivalentes que faltavam (anos de experiência, referência, primeiro, garantia, recuperação mais rápida, equipe especializada).
    'years of experience', '(world|international|global) (reference|leader)', 'reference cent(er|re)', 'the first (in|of) (brazil|the world|latin america|the country|south america)',
    'guarantee\\w* (of )?(the )?(results?|success)', '(results?|success) guaranteed', 'quicker recovery', 'shorter recovery', 'speciali[sz]ed (team|surgeons?|doctors?|physicians?|clinic|care)'],
  it: ['chirurgo plastico', 'specialista', 'pionier', 'il migliore', 'riferimento (mondiale|internazionale)', 'risultati superiori', 'precisione senza pari', 'più di 20 anni',
    'anni di esperienza', 'recupero più rapido', 'guarigione più rapida', 'garanzia', '(il|la) prim[oa] (in|del|della|al|nel) (italia|brasile|mondo|paese|america)'],
  es: ['cirujano plástico', 'especialista', 'pioner', 'el mejor', 'referencia (mundial|internacional)', 'más de 20 años', 'resultados superiores',
    'años de experiencia', 'recuperación más rápida', 'garantía', 'primer[oa]? (en|del|de la) (brasil|mundo|país|américa|españa)',
    'referente (mundial|internacional)', 'equipo especializado', 'cirujanos? especializados?'],
  fr: ['chirurgien plasticien', 'spécialiste', 'pionnier', 'le meilleur', 'référence (mondiale|internationale)', 'plus de 20 ans', 'résultats supérieurs',
    "ans d['’]expérience", 'récupération plus rapide', 'garantie', 'premi(er|ère) (au|du|de la|en) (brésil|monde|pays|amérique|france)',
    'pionni', '(convalescence|rétablissement|guérison) plus rapide', 'équipe spécialisée', 'chirurgiens? spécialisés?'],
  de: ['plastischer chirurg', 'schönheitschirurg', 'facharzt', 'spezialist', 'pionier', 'der beste', 'weltweit führend', 'über 20 jahre', 'mehr als 20 jahre',
    'jahren? erfahrung', 'schnellere (erholung|genesung)', 'garantie', 'erste[rn]? (in|im|der) (brasilien|welt|land|amerika|deutschland)',
    '(weltweite|internationale) referenz', 'referenzzentrum', 'spezialisiertes? team', 'spezialisierte[nr]? (chirurg|ärzt)\\w*', 'kürzere genesung'],
};
if (idioma && !termos[idioma]) { console.error(`idioma desconhecido: ${idioma}`); process.exit(2); }
const listas = idioma ? { [idioma]: termos[idioma] } : termos;
// Primeiro/primo/premier/erste: só a alegação de pioneirismo (com lugar), como no pt; o ordinal comum ('il primo passo') não casa.
// Termos que começam ou terminam em letra ganham fronteira de palavra; prefixos (pioneir, pionier) ficam abertos no fim.
const prefixos = new Set(['pioneir', 'pionier', 'pioner', 'pioneer', 'pionni']);
const regras = [];
for (const [lang, lista] of Object.entries(listas)) for (const t of lista) {
  const fim = prefixos.has(t) ? '' : '(?![\\p{L}])';
  regras.push({ lang, termo: t, re: new RegExp(`(?<![\\p{L}])${flex(t)}${fim}`, 'iu') });
}
if (!permitirConfirmar) regras.push({ lang: '*', termo: '[[confirmar', re: /\[\[confirm(ar)?/i });

const excecoesPath = path.join(path.dirname(new URL(import.meta.url).pathname), 'lint-cfm-excecoes.json');
const excecoes = fs.existsSync(excecoesPath) ? JSON.parse(fs.readFileSync(excecoesPath, 'utf8')) : [];
const excecaoCobre = (arq, linha) => excecoes.some((e) => e.justificativa && arq.endsWith(e.arquivo) && linha.includes(e.trecho));

const exts = new Set(['.md', '.yaml', '.yml', '.json', '.html', '.astro', '.txt', '.xml']);
const arquivos = [];
(function andar(d) {
  const st = fs.statSync(d);
  if (st.isFile()) { if (exts.has(path.extname(d))) arquivos.push(d); return; }
  for (const n of fs.readdirSync(d)) { if (n === 'node_modules' || n.startsWith('.')) continue; andar(path.join(d, n)); }
})(pasta);

// Em HTML, casa só o texto: a marcação (classes como leading-*) sai, e ficam os
// atributos que viram texto para quem lê (alt, title, aria-label, content, placeholder).
const ATTR_TEXTO = /\s(?:alt|title|aria-label|content|placeholder)\s*=\s*("[^"]*"|'[^']*')/gi;
const soTexto = (linha) => linha.replace(/<[^>]*>/g, (tag) => {
  const vals = []; let m; ATTR_TEXTO.lastIndex = 0;
  while ((m = ATTR_TEXTO.exec(tag))) vals.push(m[1].slice(1, -1));
  return ' ' + vals.join(' ') + ' ';
});

const porIdioma = {};
let total = 0;
for (const arq of arquivos) {
  const linhas = fs.readFileSync(arq, 'utf8').split('\n');
  const html = path.extname(arq) === '.html';
  linhas.forEach((linha, i) => {
    const alvo = html ? soTexto(linha) : linha;
    for (const r of regras) {
      if (!r.re.test(alvo)) continue;
      if (excecaoCobre(arq, linha)) continue;
      total++; porIdioma[r.lang] = (porIdioma[r.lang] || 0) + 1;
      console.log(`${arq}:${i + 1} [${r.lang}] "${r.termo}": ${linha.trim().slice(0, 160)}`);
    }
  });
}
console.log(`\n${arquivos.length} arquivos, ${total} ocorrencias`, porIdioma);
process.exit(total ? 1 : 0);
