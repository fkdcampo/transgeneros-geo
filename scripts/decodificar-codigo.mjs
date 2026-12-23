#!/usr/bin/env node
// Decodifica o codigo de rastreio invisivel da mensagem do WhatsApp (formato em docs/medicao/codigo-invisivel.md).
// Uso: node scripts/decodificar-codigo.mjs "texto"   ou   echo "texto" | node scripts/decodificar-codigo.mjs
// Imprime o codigo e sai com 0; sem codigo, imprime nada e sai com 1.
const DIGITOS = ['​', '‌', '‍', '⁠'];
const INICIO = '⁢';
const FIM = '⁣';

export function decodificar(texto) {
  if (!texto) return null;
  let i = texto.indexOf(INICIO);
  while (i !== -1) {
    const f = texto.indexOf(FIM, i + 1);
    if (f === -1) return null;
    const v = [...texto.slice(i + 1, f)].map((c) => DIGITOS.indexOf(c)).filter((n) => n !== -1);
    if (v.length && v.length % 4 === 0) {
      let s = '';
      for (let k = 0; k < v.length; k += 4) s += String.fromCharCode((v[k] << 6) | (v[k + 1] << 4) | (v[k + 2] << 2) | v[k + 3]);
      return s;
    }
    i = texto.indexOf(INICIO, f + 1);
  }
  return null;
}

async function ler() {
  if (process.argv.length > 2) return process.argv.slice(2).join(' ');
  let dados = '';
  for await (const parte of process.stdin) dados += parte;
  return dados;
}

const codigo = decodificar(await ler());
if (codigo) console.log(codigo);
process.exit(codigo ? 0 : 1);
