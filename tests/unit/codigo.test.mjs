// Testes unitarios do codigo de origem do lead (T7). Compila src/scripts/medicao/codigo.ts com esbuild.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
let M;
let REGEX;

function sessao(dados = {}) {
  const m = new Map(Object.entries(dados));
  globalThis.sessionStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
  return m;
}

before(async () => {
  const saida = join(mkdtempSync(join(tmpdir(), 'codigo-')), 'codigo.mjs');
  buildSync({ entryPoints: [join(raiz, 'src/scripts/medicao/codigo.ts')], bundle: true, format: 'esm', outfile: saida, platform: 'neutral', logLevel: 'error' });
  const saidaInv = join(dirname(saida), 'invisivel.mjs');
  buildSync({ entryPoints: [join(raiz, 'src/lib/codigo-invisivel.ts')], bundle: true, format: 'esm', outfile: saidaInv, platform: 'neutral', logLevel: 'error' });
  M = { ...(await import(pathToFileURL(saida).href)), decodificar: (await import(pathToFileURL(saidaInv).href)).decodificar };
  REGEX = /^\[[GMO]-[A-Z]{2,5}-\d{5}\]$/;
  globalThis.location = { pathname: '/' };
});

test('origem G, M e O com a precedencia do dicionario', () => {
  const o = M.origemDe;
  assert.equal(o(null), 'O');
  assert.equal(o({}), 'O');
  assert.equal(o({ gclid: 'x' }), 'G');
  assert.equal(o({ gbraid: 'x' }), 'G');
  assert.equal(o({ wbraid: 'x' }), 'G');
  assert.equal(o({ utm_source: 'Google' }), 'G');
  assert.equal(o({ gclid: 'x', fbclid: 'y' }), 'G');
  assert.equal(o({ utm_source: 'google', fbclid: 'y' }), 'G');
  assert.equal(o({ fbclid: 'y' }), 'M');
  for (const s of ['facebook', 'Instagram', 'meta', 'fb', 'IG']) assert.equal(o({ utm_source: s }), 'M', s);
  assert.equal(o({ utm_source: 'newsletter' }), 'O');
  assert.equal(o({ utm_source: 'bing', utm_medium: 'cpc' }), 'O');
});

const ROTAS = {
  '/': 'HOME', '/sobre': 'SOBR', '/procedimentos': 'PROC',
  '/procedimentos/feminizacao-facial': 'FFS', '/procedimentos/redesignacao-sexual': 'RED',
  '/procedimentos/feminizacao-corporal': 'CORP', '/procedimentos/masculinizacao-facial': 'MASC',
  '/procedimentos/mastectomia-masculinizadora': 'MAST', '/procedimentos/inicio-da-transicao': 'INIC',
  '/procedimentos/feminizacao-da-voz': 'FEMI', '/cirurgia-robotica': 'CIRU', '/dr-martins': 'DRMA',
  '/nossa-equipe': 'NOSS', '/indicacoes': 'INDI', '/contato': 'CONT', '/internacional': 'INTE',
  '/publicacoes': 'PUBL', '/fellow': 'FELL', '/politica-de-privacidade': 'POLI',
  '/blog': 'BLOG', '/blog/noticia/x': 'PAG', '/artigos': 'ARTI', '/artigos/x': 'PAG',
  '/cirurgia-afirmacao-genero-portugal': 'PORT', '/chirurgia-affermazione-genere-italia': 'ITAL',
  '/chirurgie-affirmation-genre-france': 'FRAN', '/cirugia-afirmacion-genero-espana': 'ESPA',
  '/geschlechtsangleichende-chirurgie-deutschland': 'DEUT', '/geschlechtsangleichende-chirurgie-schweiz': 'SCHW',
  '/gender-affirming-surgery-england': 'ENGL',
  '/it': 'IT', '/it/chi-siamo': 'CHIS', '/it/contatti': 'CONT', '/it/interventi/x': 'PAG',
};

test('PAG de todas as rotas', () => {
  for (const [rota, esperado] of Object.entries(ROTAS)) assert.equal(M.pagina(rota), esperado, rota);
  assert.equal(M.pagina('/contato/'), 'CONT');
  assert.equal(M.pagina('/procedimentos/feminizacao-facial?fbclid=x'), 'FFS');
  assert.equal(M.pagina('/ação-123'), 'ACAO');
  assert.equal(M.pagina('/a1'), 'PAG');
});

test('todo codigo casa com a regex', () => {
  for (const rota of Object.keys(ROTAS)) {
    for (const o of ['G', 'M', 'O']) {
      sessao({ tc_landing: rota, tc_attr: JSON.stringify(o === 'G' ? { gclid: 'x' } : o === 'M' ? { fbclid: 'y' } : {}) });
      const c = M.codigoLead();
      assert.match(c, REGEX, c);
      assert.ok(c.startsWith(`[${o}-`), c);
    }
  }
});

test('codigos esperados e numero fixo na sessao', () => {
  const casos = [
    [{ gclid: 'TESTE123', landing_page: '/' }, '/', 'G-HOME'],
    [{ fbclid: 'x', landing_page: '/procedimentos/feminizacao-facial' }, '/procedimentos/feminizacao-facial', 'M-FFS'],
    [null, '/cirurgia-afirmacao-genero-portugal', 'O-PORT'],
    [null, '/fellow', 'O-FELL'],
  ];
  for (const [attr, landing, prefixo] of casos) {
    const s = sessao(attr ? { tc_attr: JSON.stringify(attr), tc_landing: landing } : { tc_landing: landing });
    const c1 = M.codigoLead();
    assert.ok(c1.startsWith(`[${prefixo}-`), c1);
    assert.match(c1, REGEX);
    const n = Number(s.get('tc_lead_id'));
    assert.ok(n >= 10000 && n <= 99999);
    assert.equal(M.codigoLead(), c1);
  }
});

test('mensagem unica por idioma para todos os cta_id', () => {
  const c = '[G-HOME-12345]';
  const PT = 'Olá, vim do site e gostaria de saber mais sobre os procedimentos da Transgender.';
  const ESPERADO = {
    'pt-BR': PT,
    'pt-PT': PT,
    it: 'Ciao, vengo dal sito e vorrei saperne di più sugli interventi della Transgender.',
    en: "Hello, I came from the website and would like to know more about Transgender's procedures.",
    es: 'Hola, vengo del sitio web y me gustaría saber más sobre los procedimientos de Transgender.',
    fr: "Bonjour, je viens du site et j'aimerais en savoir plus sur les interventions de Transgender.",
    de: 'Hallo, ich komme von der Website und möchte mehr über die Eingriffe von Transgender erfahren.',
  };
  for (const [idioma, texto] of Object.entries(ESPERADO)) {
    for (const cta of ['floating_button', 'contato_agendar_consulta', 'hero_agendar', 'card_appointment_lisboa', 'desconhecido']) {
      const msg = M.mensagem(cta, idioma, c);
      assert.ok(msg.startsWith(texto), `${idioma} ${cta}`);
      assert.equal(msg.length > texto.length, true);
      assert.doesNotMatch(msg.slice(texto.length), /[\p{L}\p{N}\p{P}\p{S}\s]/u, `${idioma} ${cta}`);
      assert.equal(M.decodificar(msg), c, `${idioma} ${cta}`);
      assert.equal(M.mensagem(cta, idioma, c, 'visivel'), `${texto}\n\nCódigo: [G-HOME-12345]`, `${idioma} ${cta}`);
    }
  }
  assert.equal(M.decodificar(M.mensagem('floating_button', 'xx', c)), c);
  assert.ok(M.mensagem('floating_button', 'xx', c).startsWith(PT));
  assert.equal(M.mensagem('floating_button', 'xx', c, 'visivel'), `${PT}\n\nCódigo: [G-HOME-12345]`);
});
