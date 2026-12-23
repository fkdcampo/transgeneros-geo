// I1: gera docs/idiomas/manifesto.md, a lista exata de arquivos que a equipe de tradução cria por idioma
// (en, es, fr, de). Uso: node scripts/gerar-manifesto-idiomas.mjs
// Lê src/content (arquivos pt-BR e os artigos que só existem em it) e as regras de src/i18n/idiomas.ts.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { IDIOMAS } from '../src/i18n/idiomas.ts';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const conteudo = join(raiz, 'src', 'content');
const NOVOS = ['en', 'es', 'fr', 'de'];
const def = Object.fromEntries(IDIOMAS.map((d) => [d.codigo, d]));

const campos = (arq) => {
  let txt = readFileSync(arq, 'utf8');
  if (arq.endsWith('.md')) txt = txt.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const out = {};
  for (const l of txt.split('\n')) {
    const m = l.match(/^([a-zA-Z]+):\s*(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return out;
};
const arquivos = (col) => readdirSync(join(conteudo, col)).filter((n) => /\.(md|ya?ml)$/.test(n)).sort()
  .map((n) => ({ ...campos(join(conteudo, col, n)), col, arquivo: n }));

// Slugs sugeridos. A regra vale mais que a sugestão: a equipe pode ajustar, desde que siga a regra do slug.
const SLUG = {
  procedimentos: { en: 'procedures', es: 'procedimientos', fr: 'interventions', de: 'eingriffe' },
  noticia: { en: 'news', es: 'noticia', fr: 'actualite', de: 'nachricht' },
  paginas: {
    'cirurgia-robotica': { en: 'peritoneal-reassignment', es: 'reasignacion-peritoneal', fr: 'reassignation-peritoneale', de: 'peritoneale-geschlechtsangleichung' },
    'dr-martins': { en: 'dr-martins', es: 'dr-martins', fr: 'dr-martins', de: 'dr-martins' },
    fellow: { en: 'fellow', es: 'fellow', fr: 'fellow', de: 'fellow' },
    indicacoes: { en: 'recommended-professionals', es: 'profesionales-recomendados', fr: 'professionnels-recommandes', de: 'empfohlene-fachleute' },
    'nossa-equipe': { en: 'our-team', es: 'nuestro-equipo', fr: 'notre-equipe', de: 'unser-team' },
    'politica-de-privacidade': { en: 'privacy', es: 'privacidad', fr: 'confidentialite', de: 'datenschutz' },
    procedimentos: { en: 'procedures', es: 'procedimientos', fr: 'interventions', de: 'eingriffe' },
    publicacoes: { en: 'publications', es: 'publicaciones', fr: 'publications', de: 'publikationen' },
    sobre: { en: 'about-us', es: 'sobre-nosotros', fr: 'a-propos', de: 'ueber-uns' },
  },
  procs: {
    'feminizacao-corporal': { en: 'body-feminization', es: 'feminizacion-corporal', fr: 'feminisation-corporelle', de: 'koerperfeminisierung' },
    'feminizacao-da-voz': { en: 'voice-feminization', es: 'feminizacion-de-la-voz', fr: 'feminisation-de-la-voix', de: 'stimmfeminisierung' },
    'feminizacao-facial': { en: 'facial-feminization', es: 'feminizacion-facial', fr: 'feminisation-faciale', de: 'gesichtsfeminisierung' },
    'inicio-da-transicao': { en: 'beginning-of-transition', es: 'inicio-de-la-transicion', fr: 'debut-de-la-transition', de: 'beginn-der-transition' },
    'masculinizacao-facial': { en: 'facial-masculinization', es: 'masculinizacion-facial', fr: 'masculinisation-faciale', de: 'gesichtsmaskulinisierung' },
    'mastectomia-masculinizadora': { en: 'masculinizing-mastectomy', es: 'mastectomia-masculinizante', fr: 'mastectomie-masculinisante', de: 'maskulinisierende-mastektomie' },
    'redesignacao-sexual': { en: 'sex-reassignment', es: 'reasignacion-sexual', fr: 'reassignation-sexuelle', de: 'geschlechtsangleichung' },
  },
  unicas: {
    contato: { en: 'contact', es: 'contacto', fr: 'contact', de: 'kontakt' },
    internacional: { en: 'international', es: 'internacional', fr: 'international', de: 'international' },
  },
};

// Artigos que só existem em it (artigo-* de outros países): vão para o idioma do país do artigo quando
// ele é um dos idiomas novos. Itália já está em it; Portugal usa o pt-BR (fora desta rodada).
const PAIS_DO_ARTIGO = [
  { trecho: 'pour-les-patientes-d-allemagne', pais: 'França', idioma: 'fr' },
  { trecho: 'para-pacientes-de-alemania', pais: 'Espanha', idioma: 'es' },
  { trecho: 'for-patients-from-england', pais: 'Inglaterra', idioma: 'en' },
  { trecho: 'patientinnen-aus-deutschland', pais: 'Alemanha', idioma: 'de' },
  { trecho: 'patientinnen-aus-der-schweiz', pais: 'Suíça', idioma: 'de' },
  { trecho: 'per-pazienti-dalla-germania', pais: 'Itália', idioma: null },
  { trecho: 'para-pacientes-de-portugal', pais: 'Portugal', idioma: null },
];

const OBRIG = {
  paginas: 'idioma, rota, chave, layout, titulo, descricao, h1, atualizadoEm',
  procedimentos: 'idioma, rota, chave, slug, nome, ordem, titulo, descricao, h1',
  blog: 'idioma, rota, chave, slug, tipo, titulo, descricao, data, autor, rotaOriginal',
  estruturada: 'idioma, rota, chave, titulo, descricao, secoes',
  lista: 'idioma, rota, chave, itens',
  imprensa: 'idioma, rota, chave, itens, publicado',
};
const NAO_TRADUZ = {
  paginas: 'chave, layout, atualizadoEm, imagemHero, caminhos de imagem e URLs no corpo; nomes de pessoas, CRM e RQE',
  procedimentos: 'chave, ordem, imagemHero, caminhos de imagem e vídeo e URLs no corpo; nomes de técnicas que são marca',
  blog: 'chave, tipo, data, atualizadoEm, autor, capa; URLs e caminhos de imagem no corpo',
  home: 'chave, imagens (src), URLs e caminhos de imagem dentro de texto; nomes, CRM e RQE',
  contato: 'chave; telefone, e-mail, endereço e URLs do WhatsApp',
  internacional: 'chave, imagens (src), URLs; nomes de cidades e fontes citadas',
  equipe: 'chave, nome, registro (CRM, RQE), foto, curriculo (URL)',
  indicacoes: 'chave, nome, registro (CRM, RQE), telefone, foto, curriculo (URL)',
  locais: 'chave, cidade, status, imagem (o pais pode seguir o nome local; a página traduz o nome do país sozinha)',
  imprensa: 'chave, veiculo, data, url, arquivo, publicado, motivo',
  publicacoes: 'chave, titulo das obras, autores, revista, data, ano, doi, doiEn, pmid, isbn, link, tipo, rotulo',
  videos: 'chave, url, capa, tipo, grupo',
};
const DESTINO_ROTA_DADOS = { equipe: 'nossa-equipe', indicacoes: 'indicacoes', locais: 'internacional', imprensa: 'publicacoes', publicacoes: 'publicacoes', videos: 'home' };

const pt = (col) => arquivos(col).filter((a) => a.idioma === 'pt-BR');
const linhas = [];
const contagem = {};
const L = (s = '') => linhas.push(s);

L('# Manifesto de tradução: en, es, fr e de');
L();
L('Gerado por `node scripts/gerar-manifesto-idiomas.mjs` (tarefa I1). Não edite à mão: rode o script de novo se o conteúdo pt-BR mudar.');
L();
L('## Como o site acha a tradução');
L();
L('- Cada idioma tem prefixo próprio: en em `/en`, es em `/es`, fr em `/fr` e de em `/de` (fonte: `src/i18n/idiomas.ts`).');
L('- Uma página passa a existir no idioma quando o arquivo traduzido existe. Sem arquivo, não há rota, alternate, item no seletor nem URL no sitemap.');
L('- O par entre idiomas é feito pela **coleção + `chave`**: o arquivo traduzido repete a `chave` do arquivo de origem. A URL é o campo `rota`.');
L('- `idioma` é o código do idioma (`en`, `es`, `fr` ou `de`). `rascunho: true` tira a página do build de produção.');
L('- O arquivo de exemplo `src/content/contato/en.yaml` é provisório (`provisorio: true`). A equipe substitui o conteúdo dele.');
L('- Fonte da tradução: o texto pt-BR atual da V1 (decisão do plano). Depoimentos não entram (decisão 7).');
L('- CFM 2.336/2023 em todo idioma: sem "especialista" e equivalentes, superlativos, tempo de carreira, "referência", "pioneiro/first", CBCP, WPATH e HBO. O `node tests/lint-cfm.mjs dist` cobre os 4 idiomas.');
L();
L('## Regra do slug');
L();
L('- A `rota` começa sempre pelo prefixo do idioma. O build falha se não começar.');
L('- Páginas e procedimentos: slug traduzido, minúsculo, sem acento, palavras separadas por hífen (como no it: `/it/il-nostro-team`). A tabela traz uma sugestão por arquivo.');
L('- Procedimentos ficam sob a lista do idioma: `/en/procedures/<slug>`, `/es/procedimientos/<slug>`, `/fr/interventions/<slug>`, `/de/eingriffe/<slug>`. O campo `slug` é o último trecho da `rota`.');
L('- Notícias: `/<prefixo>/blog/<segmento>/<slug>`, com segmento `news` (en), `noticia` (es), `actualite` (fr) e `nachricht` (de). O `slug` fica igual ao do pt-BR, como no it.');
L(`- Artigos: \`${NOVOS.map((c) => def[c].listas.artigo + '/<slug>').join('`, `')}\`, com o slug do arquivo de origem. As listas \`${NOVOS.map((c) => def[c].listas.noticia).join('`, `')}\` e as de artigos aparecem sozinhas quando o idioma tem o primeiro post.`);
L('- No blog, `rotaOriginal` é igual a `rota`.');
L('- Home: `rota` igual ao prefixo (`/en`, `/es`, `/fr`, `/de`).');
L('- Arquivos de dados (equipe, indicações, locais, imprensa, publicações, vídeos): `rota` é a rota da página do idioma que usa o dado, como no it.');
L();
L('## Campos obrigatórios por coleção');
L();
L('| Coleção | Obrigatórios | Opcionais |');
L('|---|---|---|');
L(`| paginas | ${OBRIG.paginas} | resumo, faq, imagemHero, rascunho |`);
L(`| procedimentos | ${OBRIG.procedimentos} | resumo, faq, imagemHero, rascunho |`);
L(`| blog | ${OBRIG.blog} | h1, capa, capaAlt, atualizadoEm, rascunho |`);
L(`| home, contato, internacional | ${OBRIG.estruturada} | rascunho |`);
L(`| equipe, indicacoes, locais, publicacoes, videos | ${OBRIG.lista} | rascunho |`);
L(`| imprensa | ${OBRIG.imprensa} | rascunho |`);
L();
L('## O que não se traduz');
L();
L('| Coleção | Campos e trechos que ficam como na origem |');
L('|---|---|');
for (const [k, v] of Object.entries(NAO_TRADUZ)) L(`| ${k} | ${v} |`);
L();
L('Em todo arquivo: `chave` igual à da origem; nomes de pessoas, CRM, RQE, CNPJ, telefone, e-mail, URLs e caminhos de imagem nunca mudam. A interface (menu, rodapé, botões, rótulos) já está traduzida em `src/i18n`; o arquivo de conteúdo traz só o texto da página.');
L();
L('Observação sobre contato e internacional: o título e a descrição vêm do yaml; os cartões, botões e o topo da página vêm de `src/i18n/paginas.ts` (já traduzidos). O yaml de contato precisa existir para a página existir no idioma.');
L();

for (const lang of NOVOS) {
  const d = def[lang];
  const itens = [];
  // Estruturadas e listas
  for (const col of ['home', 'contato', 'internacional']) {
    const o = pt(col)[0];
    const rota = col === 'home' ? d.prefixo : `${d.prefixo}/${SLUG.unicas[col][lang]}`;
    itens.push({ origem: `src/content/${col}/${o.arquivo}`, destino: `src/content/${col}/${lang}.yaml`, chave: o.chave, rota, obs: col === 'contato' && lang === 'en' ? 'existe como provisório; substituir' : '' });
  }
  // Páginas
  for (const o of pt('paginas').filter((a) => a.layout !== 'landing')) {
    const slug = SLUG.paginas[o.chave]?.[lang] ?? o.chave;
    itens.push({ origem: `src/content/paginas/${o.arquivo}`, destino: `src/content/paginas/${lang}-${slug}.md`, chave: o.chave, rota: `${d.prefixo}/${slug}`, obs: o.chave === 'politica-de-privacidade' ? 'até existir, os links de política levam à pt-BR' : o.chave === 'fellow' ? 'não tem versão it' : '' });
  }
  // Procedimentos
  for (const o of pt('procedimentos')) {
    const slug = SLUG.procs[o.slug][lang];
    itens.push({ origem: `src/content/procedimentos/${o.arquivo}`, destino: `src/content/procedimentos/${lang}-${slug}.md`, chave: o.chave, rota: `${d.prefixo}/${SLUG.procedimentos[lang]}/${slug}`, obs: `slug: ${slug}` });
  }
  // Dados
  for (const col of ['equipe', 'indicacoes', 'locais', 'imprensa', 'publicacoes', 'videos']) {
    const o = pt(col)[0];
    const alvo = itens.find((i) => i.chave === DESTINO_ROTA_DADOS[col]) ?? itens[0];
    itens.push({ origem: `src/content/${col}/${o.arquivo}`, destino: `src/content/${col}/${lang}.yaml`, chave: o.chave, rota: alvo.rota, obs: 'dados de apoio; rota da página que usa' });
  }
  // Blog pt-BR
  for (const o of pt('blog')) {
    const rota = o.tipo === 'noticia' ? `${d.prefixo}/blog/${SLUG.noticia[lang]}/${o.slug}` : `${d.listas.artigo}/${o.slug}`;
    const pre = o.tipo === 'noticia' ? 'noticia' : 'artigo';
    itens.push({ origem: `src/content/blog/${o.arquivo}`, destino: `src/content/blog/${lang}-${pre}-${o.slug}.md`, chave: o.chave, rota, obs: o.tipo });
  }
  // Artigos só em it, do país do idioma
  for (const o of arquivos('blog').filter((a) => a.idioma === 'it' && a.tipo === 'artigo')) {
    const p = PAIS_DO_ARTIGO.find((x) => o.slug.includes(x.trecho));
    if (!p || p.idioma !== lang) continue;
    itens.push({ origem: `src/content/blog/${o.arquivo}`, destino: `src/content/blog/${lang}-artigo-${o.slug}.md`, chave: o.chave, rota: `${d.listas.artigo}/${o.slug}`, obs: `artigo só em it (pacientes de ${p.pais}); origem é o it; sem par pt-BR, fica sem alternates` });
  }
  contagem[lang] = itens.length;
  L(`## ${d.nome} (${lang}): ${itens.length} arquivos`);
  L();
  L('| # | Origem | Destino | chave | rota | Observação |');
  L('|---|---|---|---|---|---|');
  itens.forEach((i, n) => L(`| ${n + 1} | \`${i.origem}\` | \`${i.destino}\` | \`${i.chave}\` | \`${i.rota}\` | ${i.obs} |`));
  L();
}

L('## Artigos que só existem em it');
L();
L('Os `artigo-*` de outros países em `src/content/blog` existem só em it. Regra: cada um vai para o idioma do país de que fala, quando esse idioma é en, es, fr ou de; a origem da tradução é o arquivo it, e a `chave` fica igual à do it. Sem par pt-BR, o artigo não ganha alternates (o hreflang do site exige x-default no pt-BR).');
L();
L('| Artigo (it) | País | Idioma de destino |');
L('|---|---|---|');
for (const o of arquivos('blog').filter((a) => a.idioma === 'it' && a.tipo === 'artigo' && a.chave.startsWith('it-'))) {
  const p = PAIS_DO_ARTIGO.find((x) => o.slug.includes(x.trecho));
  L(`| \`${o.arquivo}\` | ${p?.pais ?? '?'} | ${p?.idioma ?? (p?.pais === 'Itália' ? 'já está em it' : 'nenhum nesta rodada (Portugal usa o pt-BR)')} |`);
}
L();
L('## Fora do manifesto');
L();
L('- Depoimentos (`src/content/depoimentos`): não entram (decisão 7).');
L('- Landings de país (`layout: landing`): já existem nos idiomas delas e seguem na raiz.');
L();
L(`Total por idioma: ${NOVOS.map((l) => `${l} ${contagem[l]}`).join(', ')}.`);

mkdirSync(join(raiz, 'docs', 'idiomas'), { recursive: true });
writeFileSync(join(raiz, 'docs', 'idiomas', 'manifesto.md'), linhas.join('\n') + '\n');
console.log('manifesto:', contagem);
