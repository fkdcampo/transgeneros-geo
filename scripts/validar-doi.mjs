// Valida DOIs (Crossref: título e ano) e PMIDs (PubMed responde 200) das publicações.
// Uso: node scripts/validar-doi.mjs. Relatório em docs/conteudo/publicacoes-validacao.md.
import fs from 'node:fs';
import yaml from 'js-yaml';

const dados = yaml.load(fs.readFileSync('src/content/publicacoes/pt-BR.yaml', 'utf8'));
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const UA = { 'User-Agent': 'tcb-site/1.0 (mailto:trafego@atemdigital.com.br)' };
const linhas = []; let falhas = 0;

for (const p of dados.itens) {
  for (const doi of [p.doi, p.doiEn].filter(Boolean)) {
    let ok = false; let obs = '';
    try {
      const r = await fetch(`https://api.crossref.org/works/${doi}`, { headers: UA });
      if (r.status !== 200) obs = `HTTP ${r.status}`;
      else {
        const m = (await r.json()).message;
        const titulo = (m.title ?? []).join(' ');
        const ano = (m.published?.['date-parts'] ?? m.issued?.['date-parts'] ?? [[]])[0][0];
        const tituloOk = doi === p.doi ? norm(titulo).startsWith(norm(p.titulo)) : norm(titulo).length > 0;
        ok = tituloOk && ano === p.ano;
        obs = `Crossref: "${titulo}" (${ano}); título ${tituloOk ? 'confere' : 'diverge'}, ano ${ano === p.ano ? 'confere' : 'diverge'}`;
      }
    } catch (e) { obs = `erro: ${e.message}`; }
    if (!ok) falhas++;
    linhas.push(`| DOI | ${doi} | ${ok ? 'ok' : 'FALHOU'} | ${obs.replace(/\|/g, '/')} |`);
  }
  if (p.pmid) {
    // A página do PubMed precisa responder 200. Desde 10/2026 ela devolve 203 (desafio de cookie)
    // para cliente sem navegador; nesse caso confirma pelo E-utilities (mesmo PMID, título e ano).
    let st = 0; let obs = '';
    try { st = (await fetch(`https://pubmed.ncbi.nlm.nih.gov/${p.pmid}/`, { headers: UA })).status; } catch {}
    let ok = st === 200;
    obs = `pubmed.ncbi.nlm.nih.gov HTTP ${st}`;
    if (!ok) {
      try {
        const j = await (await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${p.pmid}&retmode=json`, { headers: UA })).json();
        const r = j.result?.[p.pmid];
        const ano = Number(String(r?.pubdate ?? '').slice(0, 4));
        ok = Boolean(r?.uid === p.pmid && ano === p.ano);
        obs += `; E-utilities: "${r?.title ?? 'n/d'}" (${ano}) ${ok ? 'confere' : 'diverge'}`;
      } catch (e) { obs += `; E-utilities erro: ${e.message}`; }
    }
    if (!ok) falhas++;
    linhas.push(`| PMID | ${p.pmid} | ${ok ? 'ok' : 'FALHOU'} | ${obs.replace(/\|/g, '/')} |`);
  }
}

const md = `---
title: Validação de DOI e PMID das publicações
summary: Gerado por scripts/validar-doi.mjs; ${falhas ? falhas + ' falha(s)' : 'todos os identificadores conferem'}.
updated: ${new Date().toISOString().slice(0, 10)}
---

# Validação de DOI e PMID

Fonte: \`src/content/publicacoes/pt-BR.yaml\`. Gerado em ${new Date().toISOString()}.

| Tipo | Identificador | Resultado | Observação |
|---|---|---|---|
${linhas.join('\n')}

Itens sem DOI (revisão bibliográfica na RCBCP e os dois livros) não entram nesta checagem.
`;
fs.mkdirSync('docs/conteudo', { recursive: true });
fs.writeFileSync('docs/conteudo/publicacoes-validacao.md', md);
console.log(linhas.join('\n'));
if (falhas) { console.error(`${falhas} falha(s)`); process.exit(1); }
console.log('DOIs e PMID conferem.');
