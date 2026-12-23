// C3: lê a entrada home de src/content (texto da V1, CFM) e devolve os dados de cada seção da home
// no formato das seções do Lovable. O layout copia o Lovable; o texto vem daqui.
import { getCollection } from 'astro:content';
import type { ImageMetadata } from 'astro';
import blumenau6 from '../../assets/lovable/blumenau-6.jpg';
import type { IdiomaSite } from '../../i18n/idiomas';
import { linkPara } from '../../i18n/equivalentes';

const imagens = import.meta.glob<{ default: ImageMetadata }>('../../assets/origem/*', { eager: true });
export const imagemDe = (src?: string): ImageMetadata | undefined => {
  if (!src) return undefined;
  const nome = src.split('/').pop();
  const k = Object.keys(imagens).find((c) => c.endsWith('/' + nome));
  return k ? imagens[k].default : undefined;
};

const blocos = (texto?: string) => String(texto ?? '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
const link = (b: string) => b.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
const img = (b: string) => b.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
const semTravessao = (s: string) => s.replace(/\s+[\u2014\u2013]\s+/g, ': ');

// Textos de interface da home que não estão na coleção (rótulos de botão e CTA final), por idioma.
const rotulos: Record<IdiomaSite, Record<string, string>> & { 'pt-BR': Record<string, string> } = {
  'pt-BR': {
    abrirOriginal: 'Abrir original',
    assistir: 'Assistir ao vídeo',
    ctaTitulo: 'Entre em Contato',
    ctaTexto: 'Estamos aqui para ajudar você',
    ctaAgendar: 'Agendar Consulta Online',
    ctaWhatsapp: 'Falar pelo WhatsApp',
    ctaInternacional: 'Falar com Equipe Internacional',
    rotaInternacional: '/internacional',
    rotaArtigo: '/artigos/apoio-psicologico-transicao',
    anterior: 'Foto anterior',
    proxima: 'Próxima foto',
    rolar: 'Ir para o conteúdo',
    blumenauAlt: 'Centro histórico de Blumenau à noite',
  },
  it: {
    abrirOriginal: 'Apri originale',
    assistir: 'Guarda il video',
    ctaTitulo: 'Contattaci',
    ctaTexto: 'Siamo qui per aiutarti',
    ctaAgendar: 'Prenota una consulenza online',
    ctaWhatsapp: 'Chatta su WhatsApp',
    ctaInternacional: 'Parla con il team internazionale',
    rotaInternacional: '/it/internazionale',
    rotaArtigo: '/it/articoli/apoio-psicologico-transicao',
    anterior: 'Foto precedente',
    proxima: 'Foto successiva',
    rolar: 'Vai al contenuto',
    blumenauAlt: 'Centro storico di Blumenau di notte',
  },
  en: {
    abrirOriginal: 'Open original', assistir: 'Watch the video',
    ctaTitulo: 'Get in Touch', ctaTexto: 'We are here to help you', ctaAgendar: 'Schedule Online Consultation',
    ctaWhatsapp: 'Chat on WhatsApp', ctaInternacional: 'Talk to International Team',
    rotaInternacional: linkPara('/internacional', 'en'), rotaArtigo: linkPara('/artigos/apoio-psicologico-transicao', 'en'),
    anterior: 'Previous photo', proxima: 'Next photo', rolar: 'Go to content', blumenauAlt: 'Historic centre of Blumenau at night',
  },
  es: {
    abrirOriginal: 'Abrir original', assistir: 'Ver el video',
    ctaTitulo: 'Contáctanos', ctaTexto: 'Estamos aquí para ayudarte', ctaAgendar: 'Agendar consulta en línea',
    ctaWhatsapp: 'Hablar por WhatsApp', ctaInternacional: 'Hablar con el equipo internacional',
    rotaInternacional: linkPara('/internacional', 'es'), rotaArtigo: linkPara('/artigos/apoio-psicologico-transicao', 'es'),
    anterior: 'Foto anterior', proxima: 'Siguiente foto', rolar: 'Ir al contenido', blumenauAlt: 'Centro histórico de Blumenau de noche',
  },
  fr: {
    abrirOriginal: "Ouvrir l'original", assistir: 'Regarder la vidéo',
    ctaTitulo: 'Contactez-nous', ctaTexto: 'Nous sommes là pour vous aider', ctaAgendar: 'Planifier une consultation en ligne',
    ctaWhatsapp: 'Discuter sur WhatsApp', ctaInternacional: "Parler avec l'équipe internationale",
    rotaInternacional: linkPara('/internacional', 'fr'), rotaArtigo: linkPara('/artigos/apoio-psicologico-transicao', 'fr'),
    anterior: 'Photo précédente', proxima: 'Photo suivante', rolar: 'Aller au contenu', blumenauAlt: 'Centre historique de Blumenau la nuit',
  },
  de: {
    abrirOriginal: 'Original öffnen', assistir: 'Video ansehen',
    ctaTitulo: 'Kontaktieren Sie uns', ctaTexto: 'Wir sind hier, um Ihnen zu helfen', ctaAgendar: 'Online-Termin vereinbaren',
    ctaWhatsapp: 'Per WhatsApp chatten', ctaInternacional: 'Mit dem internationalen Team sprechen',
    rotaInternacional: linkPara('/internacional', 'de'), rotaArtigo: linkPara('/artigos/apoio-psicologico-transicao', 'de'),
    anterior: 'Vorheriges Foto', proxima: 'Nächstes Foto', rolar: 'Zum Inhalt', blumenauAlt: 'Historisches Zentrum von Blumenau bei Nacht',
  },
};
export type Rotulos = Record<string, string>;

export async function dadosHome(idioma: IdiomaSite) {
  const home = (await getCollection('home', (e) => e.data.idioma === idioma && !e.data.rascunho))[0].data;
  const secoes = Object.values(home.secoes as Record<string, any>);
  // As chaves das seções mudam por idioma; a ordem é a mesma nos dois arquivos.
  const [abertura, videos, orientacoes, sobre, procedimentos, robotica, recuperacao, jornada] = secoes;
  // L1: link interno do conteúdo vai para a página do idioma quando ela existe.
  const lk = (h: string) => linkPara(h, idioma);

  // Hero
  const ab = blocos(abertura.texto);
  const iH1 = ab.findIndex((b) => b.startsWith('# '));
  const europa = ab.slice(0, iH1).map(link).find(Boolean);
  const h1 = ab[iH1].replace(/^#\s+/, '');
  const corte = h1.indexOf('Trans Experience');
  const depoisH1 = ab.slice(iH1 + 1);
  const hero = {
    europa: europa ? { texto: semTravessao(europa[1]), href: lk(europa[2]) } : undefined,
    h1Inicio: corte > 0 ? h1.slice(0, corte).trim() : h1,
    h1Destaque: corte > 0 ? h1.slice(corte) : '',
    subtitulo: depoisH1.find((b) => !link(b)) ?? '',
    agendar: depoisH1.map(link).find(Boolean)?.[1] ?? '',
    procedimentos: depoisH1.filter((b) => !link(b)).at(-1) ?? '',
  };

  // Orientações
  const or = blocos(orientacoes.texto);
  const iTit = or.findIndex((b) => b.startsWith('### '));
  const orient = {
    rotulo: orientacoes.rotulo,
    titulo: orientacoes.titulo,
    subtitulo: or[0],
    artigoTitulo: or[iTit].replace(/^###\s+/, ''),
    artigoResumo: or[iTit + 1],
    artigoLer: or[iTit + 2],
  };

  // Sobre
  const so = blocos(sobre.texto);
  const soLink = so.map(link).find(Boolean)!;
  const soTexto = so.filter((b) => !link(b));
  const sob = {
    rotulo: sobre.rotulo,
    titulo: sobre.titulo,
    paragrafos: soTexto.slice(0, 2),
    itens: soTexto.slice(2),
    botao: { texto: soLink[1], href: lk(soLink[2]) },
    imagem: imagemDe(orientacoes.imagens?.[0]?.src),
    alt: orientacoes.imagens?.[0]?.alt ?? '',
  };

  // Procedimentos
  const pr = blocos(procedimentos.texto);
  const cards: { imagem?: ImageMetadata; destaque?: string; titulo: string; texto: string; texto2?: string; href: string; mais: string }[] = [];
  let atual: any = null;
  for (const b of pr.slice(1)) {
    const im = img(b);
    const ln = link(b);
    if (im) { atual = { imagem: imagemDe(im[2]) }; cards.push(atual); }
    else if (!atual) continue;
    else if (b.startsWith('### ')) atual.titulo = b.replace(/^###\s+/, '');
    else if (ln && !atual.href) { atual.href = lk(ln[2]); atual.mais = ln[1]; }
    else if (ln) { /* botão final */ }
    else if (!atual.titulo) atual.destaque = b;
    else atual.texto = b;
  }
  const prFinal = link(pr.at(-1)!)!;
  const proc = {
    titulo: procedimentos.titulo,
    subtitulo: pr[0],
    destaque: cards[0],
    cards: cards.slice(1),
    botao: { texto: prFinal[1], href: lk(prFinal[2]) },
  };

  // Robótica e fotos de Blumenau (as fotos moram na mesma seção da coleção)
  const ro = blocos(robotica.texto);
  const roItens: { titulo: string; texto: string }[] = [];
  ro.forEach((b, i) => { if (b.startsWith('#### ')) roItens.push({ titulo: b.replace(/^####\s+/, ''), texto: ro[i + 1] }); });
  const roLink = ro.map(link).find(Boolean)!;
  const fotos: { imagem: ImageMetadata; alt: string; titulo: string; texto: string }[] = [];
  ro.forEach((b, i) => {
    const im = img(b);
    const meta = im && imagemDe(im[2]);
    if (im && meta) fotos.push({ imagem: meta, alt: im[1], titulo: ro[i + 1], texto: ro[i + 2] });
  });
  // C3: a 6ª foto do carrossel do Lovable não entrou na coleção; volta aqui, com a legenda das demais.
  if (fotos.length > 0) fotos.push({ imagem: blumenau6, alt: rotulos[idioma].blumenauAlt, titulo: fotos[0].titulo, texto: fotos[0].texto });
  const rob = {
    rotulo: robotica.rotulo,
    titulo: robotica.titulo,
    texto: ro[0],
    itens: roItens,
    botao: { texto: roLink[1], href: lk(roLink[2]) },
  };

  // Recuperação em Blumenau
  const re = blocos(recuperacao.texto);
  const reLink = re.map(link).find(Boolean)!;
  const reTexto = re.filter((b) => !link(b));
  const blu = {
    rotulo: recuperacao.rotulo,
    titulo: recuperacao.titulo,
    texto: reTexto[0],
    itens: reTexto.slice(1),
    botao: { texto: reLink[1], href: lk(reLink[2]) },
    fotos,
  };

  // Jornada
  const jo = blocos(jornada.texto);
  const passos: { titulo: string; texto: string }[] = [];
  jo.forEach((b, i) => { if (b.startsWith('#### ')) passos.push({ titulo: b.replace(/^####\s+/, ''), texto: jo[i + 1] }); });
  const jor = { titulo: jornada.titulo, subtitulo: jo[0], passos };

  return {
    home,
    rotulos: rotulos[idioma],
    hero,
    videos: { rotulo: videos.rotulo, titulo: videos.titulo, subtitulo: videos.texto },
    orientacoes: orient,
    sobre: sob,
    procedimentos: proc,
    robotica: rob,
    blumenau: blu,
    jornada: jor,
  };
}
export type DadosHome = Awaited<ReturnType<typeof dadosHome>>;
