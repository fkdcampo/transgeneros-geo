// Rotas que têm página própria em src/pages (pt-BR e it). A rota genérica ([...rota].astro) não gera estas
// pelo ramo genérico. Para dar página dedicada a uma rota nova, acrescente aqui (pt-BR; as equivalentes
// dos outros idiomas entram sozinhas). I1: en, es, fr e de saem todos do template de [...rota].astro.
import { equivalente, rotasDaPagina, hreflangDe, xDefaultDe } from '../i18n/equivalentes';
import { CODIGOS, IDIOMAS, NOVOS, idiomaSite } from '../i18n/idiomas';

export const rotasDedicadasPt = [
  '/', '/404', '/contato', '/internacional', '/procedimentos', '/publicacoes',
  '/dr-martins', '/nossa-equipe', '/indicacoes',
];
// Prefixos com páginas dedicadas (procedimentos, blog e artigos), mais os prefixos dos idiomas novos.
export const prefixosDedicados = [
  '/procedimentos/', '/blog', '/artigos', '/it/blog', '/it/articoli', '/it/interventi/',
  ...IDIOMAS.filter((d) => NOVOS.includes(d.codigo)).map((d) => d.prefixo),
];

export const rotasDedicadas = new Set<string>([
  ...rotasDedicadasPt,
  ...rotasDedicadasPt.flatMap((r) => CODIGOS.map((c) => equivalente(r, c))).filter((r): r is string => !!r),
  '/it',
]);

export const layoutsGenericos = ['conteudo', 'landing'] as const;

export function ehDedicada(rota: string): boolean {
  return rotasDedicadas.has(rota) || prefixosDedicados.some((p) => {
    const base = p.replace(/\/$/, '');
    return rota === base || rota.startsWith(base + '/');
  });
}

/**
 * Alternates de uma rota em todos os idiomas que existem para ela, com x-default no pt-BR (ou na original).
 * L1: idioma regional (pt-PT, en-GB, de-CH) conta pela família, e o hreflang usa o código real da versão.
 */
export function alternatesDe(rota: string, idioma: string) {
  const familia = idiomaSite(idioma);
  const g = rotasDaPagina(rota);
  const xd = xDefaultDe(g);
  if (!xd || g[familia] !== rota) return [];
  return [
    ...IDIOMAS.filter((d) => g[d.codigo]).map((d) => ({ hreflang: hreflangDe(g[d.codigo]!), href: g[d.codigo]! })),
    { hreflang: 'x-default', href: xd },
  ];
}
