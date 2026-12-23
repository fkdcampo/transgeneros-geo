// C6: lê o corpo markdown das landings (texto atual do site novo) e separa as seções
// na ordem do Lovable. O texto vem sempre do markdown; aqui só se organiza.

export interface Link { texto: string; href: string }
export interface Bloco { tipo: 'h2' | 'h3' | 'h4' | 'img' | 'links' | 'texto'; texto: string; src?: string; alt?: string; links?: Link[] }
export interface Secao { titulo: string; bandeira?: string; antes: Bloco[]; blocos: Bloco[] }

const reLink = /\[([^\]]+)\]\(([^)]+)\)/g;
const reImg = /^!\[([^\]]*)\]\(([^)]+)\)$/;

function bloco(b: string): Bloco {
  const h = b.match(/^(#{2,4})\s+(.*)$/s);
  if (h) {
    const tipo = (['', '', 'h2', 'h3', 'h4'] as const)[h[1].length] as Bloco['tipo'];
    const img = h[2].match(/^!\[([^\]]*)\]\(([^)]+)\)(.*)$/s);
    return img ? { tipo, texto: img[3].trim(), src: img[2], alt: img[1] } : { tipo, texto: h[2].trim() };
  }
  const im = b.match(reImg);
  if (im) return { tipo: 'img', texto: '', alt: im[1], src: im[2] };
  if (b.replace(reLink, '').trim() === '') {
    const links = [...b.matchAll(reLink)].map((m) => ({ texto: m[1], href: m[2] }));
    return { tipo: 'links', texto: links[0]?.texto ?? '', links };
  }
  return { tipo: 'texto', texto: b };
}

export const ehTexto = (b?: Bloco) => b?.tipo === 'texto';
export const primeiroLink = (bs: Bloco[]) => bs.find((b) => b.tipo === 'links')?.links?.[0];

/** Itens iniciados por um cabeçalho do nível pedido. Imagem, número ou selo que
 *  aparecem antes do cabeçalho vão para o item seguinte, como no Lovable. */
export function itens(bs: Bloco[], nivel: 'h3' | 'h4') {
  const prefixo = (b: Bloco) => b.tipo === 'img' || (b.tipo === 'texto' && (/^\d+$/.test(b.texto) || b.texto.startsWith('★')));
  const out: { titulo: string; antes: Bloco[]; blocos: Bloco[] }[] = [];
  let atual: Bloco[] = [];
  const cortar = () => { let i = atual.length; while (i > 0 && prefixo(atual[i - 1])) i--; const p = atual.slice(i); atual = atual.slice(0, i); return p; };
  for (const b of bs) {
    if (b.tipo === nivel) {
      const antes = cortar();
      if (out.length) out[out.length - 1].blocos = atual;
      out.push({ titulo: b.texto, antes, blocos: [] });
      atual = [];
      continue;
    }
    atual.push(b);
  }
  // Depois do último item: descrição e rótulo ficam nele; o que sobra (botão final) é resto.
  const ultimo = out[out.length - 1];
  const resto: Bloco[] = [];
  if (ultimo) {
    const n = nivel === 'h3' ? (atual.findIndex((b) => b.tipo === 'links') >= 0 && atual.filter((b) => b.tipo === 'links').length > 1 ? atual.findIndex((b) => b.tipo === 'links') + 1 : 2) : 1;
    ultimo.blocos = atual.slice(0, n);
    resto.push(...atual.slice(n));
  }
  return { itens: out, resto };
}

export function lerLanding(corpo: string) {
  const blocos = corpo.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map(bloco);
  const iPrimeira = blocos.findIndex((b) => b.tipo === 'h2');
  const hero = blocos.slice(0, iPrimeira);
  const secoes: Secao[] = [];
  let antes: Bloco[] = [];
  let atual: Secao | null = null;
  for (const b of blocos.slice(iPrimeira)) {
    if (b.tipo === 'h2') { atual = { titulo: b.texto, bandeira: b.src, antes, blocos: [] }; secoes.push(atual); antes = []; continue; }
    atual!.blocos.push(b);
  }
  // O rótulo (sobretítulo) de cada seção aparece no markdown logo antes do "##":
  // é o último bloco de texto curto da seção anterior.
  for (let i = 1; i < secoes.length; i++) {
    const ant = secoes[i - 1].blocos;
    const ult = ant[ant.length - 1];
    const penult = ant[ant.length - 2];
    if (ult && ult.tipo === 'texto' && ult.texto.length < 40 && !/^\d+$/.test(ult.texto) && !(penult && (penult.tipo === 'h3' || penult.tipo === 'h4'))) secoes[i].antes = [ant.pop()!];
  }
  const links = hero.filter((b) => b.tipo === 'links');
  const textos = hero.filter((b) => b.tipo === 'texto' && !/^\p{Extended_Pictographic}|^\p{Regional_Indicator}|^🏴/u.test(b.texto));
  const hHero = {
    unidade: links.find((l) => l.links![0].href === '/internacional')?.links![0],
    cta: links.find((l) => l.links![0].href === '/contato')?.links![0],
    subtitulo: textos[0]?.texto,
    procedimentos: textos[1]?.texto,
  };
  const iSobre = secoes.findIndex((s) => s.titulo === 'Transgender Center Brazil');
  const meio = secoes.slice(1, iSobre);
  const orientacoes = meio[meio.length - 1];
  const videos = meio.slice(0, -1).find((s) => s.blocos.some((b) => b.links?.some((l) => /\.mp4/.test(l.href))));
  const agenda = meio.slice(0, -1).find((s) => s !== videos);
  return {
    hero: hHero,
    banner: secoes[0],
    agenda, videos, orientacoes,
    sobre: secoes[iSobre],
    procedimentos: secoes[iSobre + 1],
    robotica: secoes[iSobre + 2],
    recuperacao: secoes[iSobre + 3],
    jornada: secoes[iSobre + 4],
  };
}
