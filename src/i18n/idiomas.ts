// I1: fonte única dos idiomas do site. pt-BR fica na raiz; os demais, no prefixo próprio.
// Um idioma "existe" para uma rota quando o arquivo de conteúdo dele existe em src/content
// (ver src/i18n/equivalentes.ts). Página sem tradução não gera rota nem alternate.

export interface DefIdioma {
  codigo: IdiomaSite;
  /** Prefixo da URL ('' para a raiz). */
  prefixo: string;
  hreflang: string;
  /** Nome no próprio idioma, para o seletor. */
  nome: string;
  bandeira: string;
  /** Locale de datas (toLocaleDateString). */
  locale: string;
  /** og:locale. */
  og: string;
  /** Rotas das listas do blog no idioma (notícias e artigos). */
  listas: { noticia: string; artigo: string };
}

export type IdiomaSite = 'pt-BR' | 'it' | 'en' | 'es' | 'fr' | 'de';

export const IDIOMAS: readonly DefIdioma[] = [
  { codigo: 'pt-BR', prefixo: '', hreflang: 'pt-BR', nome: 'Português (Brasil)', bandeira: '🇧🇷', locale: 'pt-BR', og: 'pt_BR', listas: { noticia: '/blog', artigo: '/artigos' } },
  { codigo: 'it', prefixo: '/it', hreflang: 'it', nome: 'Italiano', bandeira: '🇮🇹', locale: 'it-IT', og: 'it_IT', listas: { noticia: '/it/blog', artigo: '/it/articoli' } },
  { codigo: 'en', prefixo: '/en', hreflang: 'en', nome: 'English', bandeira: '🇺🇸', locale: 'en-GB', og: 'en_GB', listas: { noticia: '/en/blog', artigo: '/en/articles' } },
  { codigo: 'es', prefixo: '/es', hreflang: 'es', nome: 'Español', bandeira: '🇪🇸', locale: 'es-ES', og: 'es_ES', listas: { noticia: '/es/blog', artigo: '/es/articulos' } },
  { codigo: 'fr', prefixo: '/fr', hreflang: 'fr', nome: 'Français', bandeira: '🇫🇷', locale: 'fr-FR', og: 'fr_FR', listas: { noticia: '/fr/blog', artigo: '/fr/articles' } },
  { codigo: 'de', prefixo: '/de', hreflang: 'de', nome: 'Deutsch', bandeira: '🇩🇪', locale: 'de-DE', og: 'de_DE', listas: { noticia: '/de/blog', artigo: '/de/artikel' } },
];

export const CODIGOS = IDIOMAS.map((i) => i.codigo) as IdiomaSite[];
export const IDIOMA_PADRAO: IdiomaSite = 'pt-BR';
/** Idiomas novos (I1), gerados pelo template parametrizado em src/pages/[...rota].astro. */
export const NOVOS: IdiomaSite[] = ['en', 'es', 'fr', 'de'];

export const defDe = (codigo: string): DefIdioma => IDIOMAS.find((i) => i.codigo === idiomaSite(codigo))!;

/**
 * Idioma do site de um idioma de conteúdo. As landings usam variantes regionais: a Suíça (de-CH) usa o de,
 * a Inglaterra (en-GB) usa o en e Portugal (pt-PT) usa o pt-BR.
 */
export function idiomaSite(idioma: string | undefined): IdiomaSite {
  if (!idioma) return IDIOMA_PADRAO;
  if ((CODIGOS as string[]).includes(idioma)) return idioma as IdiomaSite;
  const base = idioma.split('-')[0];
  if (base === 'pt') return 'pt-BR';
  return (CODIGOS as string[]).includes(base) ? (base as IdiomaSite) : IDIOMA_PADRAO;
}

/** Idioma de uma rota pelo prefixo. */
export function idiomaDaRota(rota: string): IdiomaSite {
  const d = IDIOMAS.find((i) => i.prefixo && (rota === i.prefixo || rota.startsWith(i.prefixo + '/')));
  return d?.codigo ?? IDIOMA_PADRAO;
}

/** Escolhe o valor do idioma num mapa com os 6 idiomas do site. */
export function por<T>(idioma: string | undefined, mapa: Record<IdiomaSite, T>): T {
  return mapa[idiomaSite(idioma)];
}
