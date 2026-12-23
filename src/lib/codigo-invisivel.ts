// Codigo de rastreio invisivel na mensagem do WhatsApp. Codigo puro, sem DOM, testavel em node.
// Formato: INICIO + 4 digitos base 4 por caractere ASCII (bit mais alto primeiro) + FIM.
// Digitos: U+200B = 0, U+200C = 1, U+200D = 2, U+2060 = 3. INICIO = U+2062, FIM = U+2063.
// Detalhes e snippet para o n8n: docs/medicao/codigo-invisivel.md.

export const DIGITOS = ['​', '‌', '‍', '⁠'] as const;
export const INICIO = '⁢';
export const FIM = '⁣';

/** Codifica uma string ASCII (0 a 127) em caracteres de largura zero, com marcadores de inicio e fim. */
export function codificar(codigo: string): string {
  let saida = INICIO;
  for (const ch of codigo) {
    const n = ch.charCodeAt(0);
    if (ch.length !== 1 || n > 127) throw new Error(`codigo-invisivel: caractere fora do ASCII: ${ch}`);
    for (let s = 6; s >= 0; s -= 2) saida += DIGITOS[(n >> s) & 3];
  }
  return saida + FIM;
}

/** Acha o trecho delimitado em qualquer posicao do texto e devolve o codigo, ou null.
 *  Entre os marcadores, ignora qualquer caractere que nao seja digito (outros de largura zero, por exemplo). */
export function decodificar(texto: string | null | undefined): string | null {
  if (!texto) return null;
  let i = texto.indexOf(INICIO);
  while (i !== -1) {
    const f = texto.indexOf(FIM, i + 1);
    if (f === -1) return null;
    const valores: number[] = [];
    for (const ch of texto.slice(i + 1, f)) {
      const v = (DIGITOS as readonly string[]).indexOf(ch);
      if (v !== -1) valores.push(v);
    }
    if (valores.length && valores.length % 4 === 0) {
      let codigo = '';
      for (let k = 0; k < valores.length; k += 4) {
        codigo += String.fromCharCode((valores[k] << 6) | (valores[k + 1] << 4) | (valores[k + 2] << 2) | valores[k + 3]);
      }
      return codigo;
    }
    i = texto.indexOf(INICIO, f + 1);
  }
  return null;
}

/** Quantos caracteres do esquema (digitos e marcadores) existem no texto. */
export function contarInvisiveis(texto: string): number {
  let n = 0;
  for (const ch of texto) if (ch === INICIO || ch === FIM || (DIGITOS as readonly string[]).includes(ch)) n++;
  return n;
}
