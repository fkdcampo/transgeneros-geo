// T16: helpers do blog e dos artigos. Rascunho só aparece fora do build de produção.
import { getCollection, type CollectionEntry } from 'astro:content';
import type { IdiomaSite } from '../../i18n/idiomas';

export type Post = CollectionEntry<'blog'>;
export type Idioma = IdiomaSite;
export type Tipo = 'noticia' | 'artigo';
export const POR_PAGINA = 12;
export const LIMITE_SEM_PAGINACAO = 30;

export async function posts(idioma: Idioma, tipo: Tipo): Promise<Post[]> {
  const lista = await getCollection('blog', (e) =>
    e.data.idioma === idioma && e.data.tipo === tipo && (!e.data.rascunho || !import.meta.env.PROD));
  // I1: desempate pelo id, para a ordem não depender da ordem de carga da coleção (posts com a mesma data).
  return lista.sort((a, b) => b.data.data.getTime() - a.data.data.getTime() || a.id.localeCompare(b.id));
}

export function rotaPost(p: Post): string {
  return p.data.rotaOriginal;
}

export function h1Post(p: Post): string {
  return p.data.h1 ?? p.data.titulo.split(' | ')[0].trim();
}

export function caminhosPosts(lista: Post[]) {
  return lista.map((p) => ({ params: { slug: rotaPost(p).split('/').pop()! }, props: { post: p, todos: lista } }));
}

export function paginar<T>(lista: T[], pagina: number): T[] {
  if (lista.length <= LIMITE_SEM_PAGINACAO) return pagina === 1 ? lista : [];
  return lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
}

export function totalPaginas(n: number): number {
  return n <= LIMITE_SEM_PAGINACAO ? 1 : Math.ceil(n / POR_PAGINA);
}

export function altCapa(p: Post): string {
  return p.data.capaAlt ?? h1Post(p);
}
