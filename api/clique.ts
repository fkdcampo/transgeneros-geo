// Clique guardado (T20, decisao 12): beacon do site, valida e repassa para a RPC do DASHATEM.
// Responde sempre 204. Registra so o status da chamada, nunca o payload.
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { lerCorpo, validarClique, origemPermitida, LIMITE_CORPO } from '../src/lib/clique-validacao.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method !== 'POST') return void res.status(204).end();
    if (!origemPermitida(req.headers.origin, req.headers.referer)) return void res.status(204).end();
    const tamanho = Number(req.headers['content-length'] || 0);
    if (tamanho > LIMITE_CORPO) return void res.status(204).end();
    const tipo = String(req.headers['content-type'] || '');
    if (!/^(text\/plain|application\/json)/i.test(tipo)) return void res.status(204).end();
    const dados = validarClique(lerCorpo(req.body), req.headers['x-vercel-ip-country']);
    const url = process.env.SUPABASE_URL_DASHATEM;
    const chavePub = process.env.SUPABASE_PUBLISHABLE_KEY_DASHATEM;
    const chave = process.env.TCB_CLIQUES_CHAVE;
    if (!dados || !url || !chavePub || !chave) return void res.status(204).end();
    const r = await fetch(`${url}/rest/v1/rpc/tcb_registrar_clique`, {
      method: 'POST',
      headers: { apikey: chavePub, Authorization: `Bearer ${chavePub}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ dados, chave }),
    });
    console.log(`clique rpc status ${r.status}`);
  } catch {
    console.log('clique rpc falhou');
  }
  res.status(204).end();
}
