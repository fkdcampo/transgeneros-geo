// C4: leitor simples do markdown das páginas de conteúdo. Transforma o corpo da entrada em blocos
// (título, parágrafo, imagem, lista, link solto) para os templates montarem a marcação do Lovable
// com o texto atual do site novo.
import type { ImageMetadata } from 'astro';
import { linkPara } from '../../i18n/equivalentes';

const imagens = import.meta.glob<{ default: ImageMetadata }>('/src/assets/origem/*', { eager: true });

export type Bloco =
  | { t: 'h'; n: number; html: string; texto: string }
  | { t: 'p'; html: string; texto: string }
  | { t: 'img'; alt: string; img?: ImageMetadata; caminho: string }
  | { t: 'ul' | 'ol'; itens: string[] }
  | { t: 'link'; texto: string; href: string; wa?: boolean }
  | { t: 'table'; cab: string[]; linhas: string[][] };

export interface Secao { titulo: string; html: string; blocos: Bloco[] }

// I6: link de WhatsApp escrito no conteúdo (wa.me, api.whatsapp.com, whatsapp.com/send) não sai com o texto
// fixo do arquivo: vira link data-wa com cta_id conteudo_whatsapp, e o clique monta a mensagem do idioma
// (src/config/medicao.ts) com o código de rastreio, pelo mesmo mecanismo do WhatsAppCta.
export const CTA_CONTEUDO_WA = 'conteudo_whatsapp';
export const ehLinkWhatsapp = (u: string) => /^https?:\/\/(wa\.me|(api\.|web\.|www\.)?whatsapp\.com)\//i.test(u);
const numeroWa = (u: string) => u.match(/wa\.me\/(\d+)/)?.[1] ?? u.match(/[?&]phone=(\d+)/)?.[1];
/** href limpo (sem o texto do arquivo) para o link de WhatsApp do conteúdo. */
export const hrefWhatsapp = (u: string) => { const n = numeroWa(u); return n ? `https://wa.me/${n}` : u.split('?')[0]; };
const atributosWa = (idioma?: string) => ` data-wa data-cta-id="${CTA_CONTEUDO_WA}"${idioma ? ` data-idioma="${idioma}"` : ''}`;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Markdown em linha: escape, negrito, itálico, código e links. L1: com `idioma`, link interno (rota pt ou de
 * outro idioma) vira a página equivalente do idioma quando ela existe (src/i18n/equivalentes.ts, linkPara).
 */
export function inline(s: string, idioma?: string): string {
  let h = esc(s.replace(/\\([\\`*_{}\[\]()#+\-.!|])/g, '$1'));
  h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
  h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  h = h.replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>');
  h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, t, u) => {
    if (ehLinkWhatsapp(u)) return `<a href="${hrefWhatsapp(u)}"${atributosWa(idioma)} rel="noopener" target="_blank">${t}</a>`;
    const externo = /^https?:/.test(u);
    if (!externo && idioma) u = linkPara(u, idioma);
    return `<a href="${u}"${externo ? ' rel="noopener" target="_blank"' : ''}>${t}</a>`;
  });
  return h;
}

/** Texto puro (sem marcação) de um trecho markdown em linha. */
export const textoDe = (s: string) => s.replace(/\\(.)/g, '$1').replace(/\*\*|\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();

export function imagemDe(caminho: string): ImageMetadata | undefined {
  const nome = caminho.split('/').pop();
  return imagens[`/src/assets/origem/${nome}`]?.default;
}

/** Blocos do markdown. L1: `idioma` leva os links internos à página equivalente do idioma (linkPara). */
export function blocos(md: string, idioma?: string): Bloco[] {
  const linhas = md.replace(/\r/g, '').split('\n');
  const out: Bloco[] = [];
  let par: string[] = [];
  let lista: { t: 'ul' | 'ol'; itens: string[] } | null = null;
  const fechaPar = () => {
    if (!par.length) return;
    const txt = par.join(' ').trim();
    par = [];
    const img = txt.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (img) { out.push({ t: 'img', alt: img[1], caminho: img[2], img: imagemDe(img[2]) }); return; }
    const link = txt.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) { const wa = ehLinkWhatsapp(link[2]); out.push({ t: 'link', texto: textoDe(link[1]), href: wa ? hrefWhatsapp(link[2]) : idioma ? linkPara(link[2], idioma) : link[2], ...(wa && { wa }) }); return; }
    out.push({ t: 'p', html: inline(txt, idioma), texto: textoDe(txt) });
  };
  const fechaLista = () => { if (lista) { out.push(lista); lista = null; } };
  // Tabela GFM: linha de cabeçalho com "|", seguida da linha separadora (|---|---|).
  const celulas = (l: string) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => inline(c.trim(), idioma));
  const ehSep = (l?: string) => !!l && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
  let tabela: Extract<Bloco, { t: 'table' }> | null = null;
  for (let k = 0; k < linhas.length; k++) {
    const bruta = linhas[k];
    const l = bruta.trimEnd();
    if (tabela) {
      if (l.includes('|') && l.trim()) { tabela.linhas.push(celulas(l)); continue; }
      out.push(tabela); tabela = null;
    }
    if (!l.trim()) { fechaPar(); continue; }
    if (l.includes('|') && ehSep(linhas[k + 1])) { fechaPar(); fechaLista(); tabela = { t: 'table', cab: celulas(l), linhas: [] }; k++; continue; }
    // Título: aceita "### Texto" e também "###" sozinho (título vazio; o texto vem no parágrafo seguinte).
    const h = l.match(/^(#{1,6})(?:\s+(.*?))?\s*#*$/);
    if (h) { fechaPar(); fechaLista(); const t = h[2] ?? ''; out.push({ t: 'h', n: h[1].length, html: inline(t, idioma), texto: textoDe(t) }); continue; }
    const li = l.match(/^\s*([-*+]|\d+\.)\s+(.*)$/);
    if (li) {
      fechaPar();
      const tipo = /\d/.test(li[1]) ? 'ol' : 'ul';
      if (!lista || lista.t !== tipo) { fechaLista(); lista = { t: tipo, itens: [] }; }
      lista.itens.push(inline(li[2], idioma));
      continue;
    }
    if (lista && /^\s{2,}/.test(bruta)) { lista.itens[lista.itens.length - 1] += ' ' + inline(l.trim(), idioma); continue; }
    fechaLista();
    par.push(l.trim());
  }
  if (tabela) out.push(tabela);
  fechaPar(); fechaLista();
  return out;
}

/** Divide os blocos por título de um nível (padrão h2). */
export function secoes(bs: Bloco[], nivel = 2): { antes: Bloco[]; secoes: Secao[] } {
  const antes: Bloco[] = [];
  const ss: Secao[] = [];
  for (const b of bs) {
    if (b.t === 'h' && b.n === nivel) ss.push({ titulo: b.texto, html: b.html, blocos: [] });
    else if (ss.length) ss[ss.length - 1].blocos.push(b);
    else antes.push(b);
  }
  return { antes, secoes: ss };
}

export const so = <T extends Bloco['t']>(bs: Bloco[], t: T) => bs.filter((b) => b.t === t) as Extract<Bloco, { t: T }>[];

/** Imagens no fim de uma seção que pertencem ao topo da seção seguinte (no Lovable a foto vem antes do título). */
export function puxarImagens(ss: Secao[]): Secao[] {
  const out = ss.map((s) => ({ ...s, blocos: [...s.blocos] }));
  for (let i = 0; i < out.length - 1; i++) {
    // Só uma imagem solta no fim; um par de imagens seguidas é grade da própria seção.
    const bs = out[i].blocos;
    if (bs[bs.length - 1]?.t === 'img' && bs[bs.length - 2]?.t !== 'img') out[i + 1].blocos.unshift(bs.pop()!);
  }
  return out;
}

/** Agrupa os blocos em: grupos de imagens seguidas, e grupos "h3 + o que vem até o próximo h3". */
export type Grupo =
  | { g: 'p'; b: Extract<Bloco, { t: 'p' }> }
  | { g: 'imgs'; imgs: Extract<Bloco, { t: 'img' }>[] }
  | { g: 'sub'; titulo: string; blocos: Bloco[]; img?: Extract<Bloco, { t: 'img' }> }
  | { g: 'outro'; b: Bloco };

export function agrupar(bs: Bloco[], nivelSub = 3): Grupo[] {
  const out: Grupo[] = [];
  let atual: Extract<Grupo, { g: 'sub' }> | null = null;
  for (let i = 0; i < bs.length; i++) {
    const b = bs[i];
    if (b.t === 'h' && b.n === nivelSub) {
      // imagem logo antes do subtítulo vai junto dele
      let img: Extract<Bloco, { t: 'img' }> | undefined;
      const ult = out[out.length - 1];
      if (!atual && ult?.g === 'imgs' && ult.imgs.length === 1) { out.pop(); img = ult.imgs[0]; }
      else if (atual && atual.blocos[atual.blocos.length - 1]?.t === 'img') img = atual.blocos.pop() as Extract<Bloco, { t: 'img' }>;
      atual = { g: 'sub', titulo: b.texto, blocos: [], img };
      out.push(atual);
      continue;
    }
    if (atual) { atual.blocos.push(b); continue; }
    if (b.t === 'img') {
      const ult = out[out.length - 1];
      if (ult?.g === 'imgs') ult.imgs.push(b); else out.push({ g: 'imgs', imgs: [b] });
    } else if (b.t === 'p') out.push({ g: 'p', b });
    else out.push({ g: 'outro', b });
  }
  return out;
}
