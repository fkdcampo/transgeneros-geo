// T18: /llms.txt com resumo factual, fatos de identidade e páginas principais. Sem especialidade e sem claim.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { clinica as c, medico as m } from '../config/site';
import { SITE, abs } from '../lib/jsonld';
import { IDIOMAS } from '../i18n/idiomas';
import { equivalente } from '../i18n/equivalentes';

export const GET: APIRoute = async () => {
  const procs = (await getCollection('procedimentos', (e) => e.data.idioma === 'pt-BR' && !e.data.rascunho)).sort((a, b) => a.data.ordem - b.data.ordem);
  const principais: [string, string][] = [
    ['/', 'Página inicial da clínica.'],
    ['/procedimentos', 'Lista dos procedimentos realizados.'],
    ['/dr-martins', 'Registros profissionais, formação e trajetória do Dr. Martins.'],
    ['/nossa-equipe', 'Equipe da clínica.'],
    ['/publicacoes', 'Artigos científicos, livros e matérias de imprensa.'],
    ['/internacional', 'Informações para pacientes de outros países.'],
    ['/blog', 'Notícias da clínica.'],
    ['/artigos', 'Artigos e guias.'],
    ['/contato', 'Endereço, WhatsApp e e-mail.'],
  ];
  const linhas = [
    `# ${c.nomeFantasia}`,
    '',
    `> Clínica em ${c.endereco.cidade}/${c.endereco.uf}, Brasil, que realiza cirurgias de afirmação de gênero. Médico da clínica: ${m.nomeCanonico} (${m.nomeUso}).`,
    '',
    '## Fatos',
    `- Nome canônico do médico: ${m.nomeCanonico}`,
    `- Nome de uso: ${m.nomeUso}`,
    `- Nome de registro: ${m.nomeRegistro}`,
    `- Registros: ${m.crms.map((r) => r.texto).join(', ')}`,
    `- Graduação: ${m.graduacao.curso}, ${m.graduacao.instituicao}, ${m.graduacao.ano}`,
    `- Clínica: ${c.nomeFantasia} (${c.razaoSocial}, CNPJ ${c.cnpj}, CNES ${c.cnes})`,
    `- Endereço: ${c.endereco.linha}`,
    `- WhatsApp: ${c.telefone} (https://wa.me/${c.whatsapp})`,
    `- E-mail: ${c.email}`,
    `- Site: ${SITE}`,
    '',
    '## Páginas principais',
    ...principais.map(([r, d]) => `- [${abs(r)}](${abs(r)}): ${d}`),
    '',
    '## Procedimentos',
    ...procs.map((p) => `- [${p.data.nome}](${abs(p.data.rota)}): ${p.data.descricao}`),
    '',
    '## Idiomas',
    // I1: um idioma entra aqui quando a home dele existe (src/i18n/equivalentes.ts).
    ...IDIOMAS.filter((d) => d.codigo === 'pt-BR' || equivalente('/', d.codigo)).map((d) => `- ${d.nome}: ${d.codigo === 'pt-BR' ? SITE : abs(equivalente('/', d.codigo)!)}`),
    `- Páginas de atendimento em português de Portugal, francês, espanhol, alemão e inglês: ${abs('/internacional')}`,
    '',
  ];
  return new Response(linhas.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
