// I1: equivalências entre idiomas, derivadas de src/content. Duas entradas são a mesma página em idiomas
// diferentes quando estão na mesma coleção e têm a mesma `chave`; a URL de cada uma é o campo `rota`.
// Assim um idioma passa a existir para uma página quando o arquivo dele existe. Rascunho não conta.
// As listas do blog (notícias e artigos) existem no idioma quando há pelo menos um post daquele tipo.
// (T11: na dúvida, não ligar. Entrada sem par com a mesma chave fica sem equivalente.)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { CODIGOS, IDIOMAS, idiomaSite, idiomaDaRota, type IdiomaSite } from './idiomas';

/** Coleções cujas entradas são páginas (as demais são dados de apoio de uma página). */
const COLECOES_PAGINA = ['paginas', 'procedimentos', 'blog', 'home', 'contato', 'internacional'];

type Entrada = { colecao: string; arquivo: string; idioma: string; rota: string; chave: string; tipo?: string; layout?: string };

function lerConteudo(): Entrada[] {
  const raiz = join(process.cwd(), 'src', 'content');
  const saida: Entrada[] = [];
  for (const colecao of COLECOES_PAGINA) {
    const dir = join(raiz, colecao);
    let nomes: string[] = [];
    try { nomes = readdirSync(dir); } catch { continue; }
    for (const n of nomes.sort()) {
      const p = join(dir, n);
      if (statSync(p).isDirectory() || !/\.(md|ya?ml)$/.test(n)) continue;
      let txt = readFileSync(p, 'utf8');
      if (n.endsWith('.md')) txt = txt.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      const campo = (k: string) => txt.match(new RegExp(`^${k}:\\s*["']?([^"'\\n]+?)["']?\\s*$`, 'm'))?.[1]?.trim();
      if (campo('rascunho') === 'true') continue;
      const idioma = campo('idioma'); const rota = campo('rota'); const chave = campo('chave');
      if (!idioma || !rota || !chave) continue;
      // L1: landings de país entram nos grupos. As traduções têm a mesma `chave` da landing original.
      saida.push({ colecao, arquivo: `${colecao}/${n}`, idioma, rota, chave, tipo: campo('tipo'), layout: campo('layout') });
    }
  }
  return saida;
}

export const entradasConteudo: Entrada[] = lerConteudo();

/** L1: idioma real de cada rota (pt-PT, en-GB, de-CH nas landings originais), usado no hreflang. */
const idiomaReal = new Map<string, string>();

/**
 * Grupos de equivalência: cada grupo é um mapa idioma do site -> rota. L1: variantes regionais entram pela
 * família (pt-PT na pt-BR, en-GB na en, de-CH na de). Se a família já tem uma rota, a primeira fica, com
 * preferência para o código exato do site.
 */
const grupos: Partial<Record<IdiomaSite, string>>[] = [];
{
  const porChave = new Map<string, Partial<Record<IdiomaSite, string>>>();
  const ordenadas = [...entradasConteudo].sort((a, b) => Number(!(CODIGOS as string[]).includes(a.idioma)) - Number(!(CODIGOS as string[]).includes(b.idioma)));
  for (const e of ordenadas) {
    const familia = idiomaSite(e.idioma);
    if (familia !== e.idioma && e.idioma.split('-')[0] !== familia.split('-')[0]) continue;
    const k = `${e.colecao}|${e.chave}`;
    const g = porChave.get(k) ?? {};
    if (!g[familia]) { g[familia] = e.rota; idiomaReal.set(e.rota, e.idioma); }
    porChave.set(k, g);
  }
  // Listas do blog
  for (const tipo of ['noticia', 'artigo'] as const) {
    const g: Partial<Record<IdiomaSite, string>> = {};
    for (const d of IDIOMAS) if (entradasConteudo.some((e) => e.colecao === 'blog' && e.idioma === d.codigo && e.tipo === tipo)) g[d.codigo] = d.listas[tipo];
    porChave.set(`lista|${tipo}`, g);
  }
  grupos.push(...porChave.values());
}

const grupoDe = new Map<string, Partial<Record<IdiomaSite, string>>>();
for (const g of grupos) for (const r of Object.values(g)) if (r && !grupoDe.has(r)) grupoDe.set(r, g);

/** Rotas da página em cada idioma que existe (vazio quando a rota não tem par). */
export function rotasDaPagina(rota: string): Partial<Record<IdiomaSite, string>> {
  const g = grupoDe.get(rota);
  return g && Object.keys(g).length > 1 ? g : {};
}

/** Rota equivalente no idioma, ou undefined quando não há tradução. */
export function equivalente(rota: string, idioma: string): string | undefined {
  const alvo = idiomaSite(idioma);
  const g = grupoDe.get(rota);
  if (!g) return undefined;
  const r = g[alvo];
  return r && r !== rota ? r : undefined;
}

/** Rota de cada `chave` (a primeira, que é a original), para linkPara aceitar a chave. */
// Prioridade da original: pt-BR (ou pt-PT), depois it, depois a primeira entrada.
const rotaDaChave = new Map<string, string>();
const prio = (i: string) => (idiomaSite(i) === 'pt-BR' ? 0 : i === 'it' ? 1 : 2);
for (const e of [...entradasConteudo].sort((a, b) => prio(a.idioma) - prio(b.idioma))) if (!rotaDaChave.has(e.chave)) rotaDaChave.set(e.chave, e.rota);

/**
 * L1: resolvedor único de link interno. Recebe uma rota ("/contato", "/contato#mapa") ou uma `chave` de
 * conteúdo e devolve a versão da página no idioma pedido (família: pt-PT conta como pt-BR, en-GB como en,
 * de-CH como de) quando ela existe; senão, a rota original. Link externo, âncora e mailto passam intactos.
 */
export function linkPara(chaveOuRota: string | undefined, idioma: string | undefined): string {
  if (!chaveOuRota) return chaveOuRota as unknown as string;
  if (!chaveOuRota.startsWith('/')) {
    if (/^[a-z][a-z0-9+.-]*:|^#|^\?/i.test(chaveOuRota)) return chaveOuRota;
    const r = rotaDaChave.get(chaveOuRota);
    return r ? linkPara(r, idioma) : chaveOuRota;
  }
  if (chaveOuRota.startsWith('//')) return chaveOuRota;
  // L1: link explícito para a home de outro idioma ("Sito in italiano" -> /it) é escolha de idioma, não se reescreve.
  if (ehHomeDeIdioma(chaveOuRota)) return chaveOuRota;
  const m = chaveOuRota.match(/^([^?#]*)(.*)$/)!;
  const base = m[1].length > 1 ? m[1].replace(/\/$/, '') : m[1];
  const g = grupoDe.get(base);
  const alvo = g?.[idiomaSite(idioma)];
  return (alvo ?? m[1]) + m[2];
}

/** Home com prefixo de idioma (/it, /en, /es, /fr, /de), alvo fixo de links "site em X". */
export function ehHomeDeIdioma(href: string): boolean {
  const base = href.split(/[?#]/)[0].replace(/\/$/, '');
  return IDIOMAS.some((d) => d.prefixo && d.prefixo === base);
}

/** Rota no idioma: a tradução quando existe, senão a própria rota (mesmo que linkPara). */
export function rotaEm(rota: string, idioma: string): string {
  return linkPara(rota, idioma);
}

/** L1: código hreflang da rota (pt-PT, en-GB, de-CH nas landings originais; o do idioma do site nas demais). */
export function hreflangDe(rota: string): string {
  const real = idiomaReal.get(rota);
  if (real) return real;
  return IDIOMAS.find((d) => d.codigo === idiomaDaRota(rota))!.hreflang;
}

/** Rota x-default do grupo: a pt-BR (ou pt-PT), senão a original sem prefixo de idioma. */
export function xDefaultDe(g: Partial<Record<IdiomaSite, string>>): string | undefined {
  return g['pt-BR'] ?? Object.values(g).find((r) => r && idiomaDaRota(r) === 'pt-BR');
}

/** Grupos com pelo menos dois idiomas e x-default (base de hreflang e sitemap). */
export function gruposComAlternates(): Partial<Record<IdiomaSite, string>>[] {
  return grupos.filter((g) => xDefaultDe(g) && Object.keys(g).length > 1);
}

/** Pares pt-BR -> it (compatibilidade com o mapa antigo de T11). */
export const equivalentesIt: Record<string, string> = Object.fromEntries(
  gruposComAlternates().filter((g) => g['pt-BR'] && g.it).map((g) => [g['pt-BR']!, g.it!]).sort(([a], [b]) => a.localeCompare(b)),
);

/** Idiomas com pelo menos uma página publicada. */
export const idiomasAtivos: IdiomaSite[] = IDIOMAS.map((d) => d.codigo).filter((c) => entradasConteudo.some((e) => e.idioma === c));
