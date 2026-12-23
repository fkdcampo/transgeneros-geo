// Países dos atendimentos internacionais: chave única a partir do nome que vem em src/content/locais
// (que mistura grafias, como "Itália", "Italia", "France", "España"), nome do país por idioma e o rótulo
// do grupo "outros atendimentos na Europa" das landings.

export type ChavePais = 'italia' | 'franca' | 'espanha' | 'portugal' | 'alemanha' | 'suica' | 'inglaterra';

const sem = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const apelidos: Record<string, ChavePais> = {
  italia: 'italia', italy: 'italia', italie: 'italia', italien: 'italia',
  franca: 'franca', france: 'franca', francia: 'franca', frankreich: 'franca',
  espanha: 'espanha', espana: 'espanha', spagna: 'espanha', spain: 'espanha', espagne: 'espanha', spanien: 'espanha',
  portugal: 'portugal', portogallo: 'portugal',
  alemanha: 'alemanha', germania: 'alemanha', germany: 'alemanha', allemagne: 'alemanha', alemania: 'alemanha', deutschland: 'alemanha',
  suica: 'suica', svizzera: 'suica', switzerland: 'suica', suisse: 'suica', suiza: 'suica', schweiz: 'suica',
  inglaterra: 'inglaterra', inghilterra: 'inglaterra', england: 'inglaterra', angleterre: 'inglaterra', 'reino unido': 'inglaterra', 'regno unito': 'inglaterra',
};

/** Chave do país pelo nome em qualquer idioma; sem correspondência, devolve o nome normalizado. */
export const chavePais = (nome: string): string => apelidos[sem(nome)] ?? sem(nome);

type Lingua = 'pt' | 'it' | 'fr' | 'es' | 'de' | 'en';
export const linguaDe = (idioma: string): Lingua => (idioma.split('-')[0] as Lingua) in nomes.italia ? (idioma.split('-')[0] as Lingua) : 'pt';

const nomes: Record<ChavePais, Record<Lingua, string>> = {
  italia: { pt: 'Itália', it: 'Italia', fr: 'Italie', es: 'Italia', de: 'Italien', en: 'Italy' },
  franca: { pt: 'França', it: 'Francia', fr: 'France', es: 'Francia', de: 'Frankreich', en: 'France' },
  espanha: { pt: 'Espanha', it: 'Spagna', fr: 'Espagne', es: 'España', de: 'Spanien', en: 'Spain' },
  portugal: { pt: 'Portugal', it: 'Portogallo', fr: 'Portugal', es: 'Portugal', de: 'Portugal', en: 'Portugal' },
  alemanha: { pt: 'Alemanha', it: 'Germania', fr: 'Allemagne', es: 'Alemania', de: 'Deutschland', en: 'Germany' },
  suica: { pt: 'Suíça', it: 'Svizzera', fr: 'Suisse', es: 'Suiza', de: 'Schweiz', en: 'Switzerland' },
  inglaterra: { pt: 'Inglaterra', it: 'Inghilterra', fr: 'Angleterre', es: 'Inglaterra', de: 'England', en: 'England' },
};

/** Nome do país no idioma da página; país desconhecido sai como veio. */
export function nomePais(nome: string, idioma: string): string {
  const k = chavePais(nome) as ChavePais;
  return nomes[k]?.[linguaDe(idioma)] ?? nome;
}

export const outrosEuropa: Record<Lingua, string> = {
  pt: 'Outros atendimentos na Europa',
  it: 'Altre visite in Europa',
  fr: 'Autres consultations en Europe',
  es: 'Otras consultas en Europa',
  de: 'Weitere Beratungstermine in Europa',
  en: 'Other consultations in Europe',
};

/** Agrupa itens por país, na ordem em que o país aparece; o país `primeiro`, se houver, vai à frente. */
export function agruparPorPais<T extends { pais: string }>(itens: T[], primeiro?: string): { chave: string; pais: string; itens: T[] }[] {
  const grupos: { chave: string; pais: string; itens: T[] }[] = [];
  for (const it of itens) {
    const k = chavePais(it.pais);
    let g = grupos.find((x) => x.chave === k);
    if (!g) { g = { chave: k, pais: it.pais, itens: [] }; grupos.push(g); }
    g.itens.push(it);
  }
  if (primeiro) {
    const i = grupos.findIndex((g) => g.chave === primeiro);
    if (i > 0) grupos.unshift(...grupos.splice(i, 1));
  }
  return grupos;
}

/** País de cada mercado das landings. */
export const paisDoMercado: Record<string, ChavePais> = {
  portugal: 'portugal', italy: 'italia', france: 'franca', spain: 'espanha', germany: 'alemanha', switzerland: 'suica', england: 'inglaterra',
};
