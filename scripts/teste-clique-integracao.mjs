// Teste de integracao do clique guardado (pronto para a T26, nao rodar antes do SQL aplicado).
// Uso: node scripts/teste-clique-integracao.mjs <baseUrl>
const base = process.argv[2];
if (!base) { console.error('Uso: node scripts/teste-clique-integracao.mjs <baseUrl>'); process.exit(1); }
const corpo = {
  codigo_lead: '[O-TEST-12345]',
  cta_id: 'teste_integracao',
  page_path: '/teste-onda2',
  landing_page: '/teste-onda2',
  utm_source: 'teste',
  gclid: 'TESTE-ONDA2',
  consentimento: { fonte: 'padrao' },
};
const r = await fetch(new URL('/api/clique', base), { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(corpo) });
console.log(`status ${r.status} (esperado 204)`);
console.log('Conferir no DASHATEM:');
console.log("  select * from public.tcb_site_cliques where codigo_lead = '[O-TEST-12345]' order by criado_em desc limit 5;");
console.log("  esperado: 1 linha nova com gclid = 'TESTE-ONDA2', site = 'transgeneros.com.br' e pais preenchido.");
console.log('  se o pais for da lista de consentimento, gclid vem vazio (regra correta).');
console.log("  limpeza depois: delete from public.tcb_site_cliques where codigo_lead = '[O-TEST-12345]';");
