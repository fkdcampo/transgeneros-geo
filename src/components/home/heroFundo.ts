// C7a: fontes do fundo do hero (home e landings). Mesmo pôster e mesma foto do Lovable;
// a página usa preloadsHero() no slot head para a imagem LCP sair junto com o HTML.
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import quadro from '../../assets/lovable/hero-video-quadro.jpg';
import medico from '../../assets/marca/hero-medico.jpg';

export const telaCelular = '(max-width: 767px)';
export const telaComputador = '(min-width: 768px)';
const srcset = async (img: ImageMetadata, larguras: number[], format: 'avif' | 'webp') =>
  (await Promise.all(larguras.map(async (w) => `${(await getImage({ src: img, width: w, format, quality: 60 })).src} ${w}w`))).join(', ');

let cache: Promise<FontesHero> | undefined;
export interface FontesHero { celAvif: string; celWebp: string; pcAvif: string; pcWebp: string; fallback: string; largura: number; altura: number }
export function fontesHero(): Promise<FontesHero> {
  cache ??= (async () => ({
    celAvif: await srcset(medico, [412, 640], 'avif'),
    celWebp: await srcset(medico, [412, 640], 'webp'),
    pcAvif: await srcset(quadro, [704], 'avif'),
    pcWebp: await srcset(quadro, [704], 'webp'),
    fallback: (await getImage({ src: quadro, width: 704, format: 'webp' })).src,
    largura: quadro.width,
    altura: quadro.height,
  }))();
  return cache;
}
