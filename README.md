# site-transgeneros

Site do www.transgeneros.com.br. Astro 5 estático, Tailwind 4 pelo Vite, publicado na Vercel (time `atem2`).

## Como rodar

```
npm install
npm run dev        # servidor local em http://localhost:4321
npm run build      # gera dist/
npm run preview    # serve o build
npm test           # Playwright
npm run verificar  # por ora, só o build
```

Node 20 ou mais novo.

## Como publicar

Projeto Vercel `site-transgeneros` no time `atem2`, ligado ao repo `atemdigital/site-transgeneros`.
Push na `main` publica em produção. Manual: `vercel deploy --prod --scope atem2`.

Alias de produção: https://site-transgeneros.vercel.app (sem domínio próprio por enquanto).
O host `*.vercel.app` sempre responde `X-Robots-Tag: noindex, nofollow` (regra de host no `vercel.json`).

## Funções serverless

Caminho validado na T1 (14/10/2026): Astro estático sem adapter, função em `api/<nome>.ts` na raiz do repo (zero-config da Vercel, `@vercel/node`). O teste `api/ping.ts` respondeu 200 com `{"ok":true}` e os headers e redirects do `vercel.json` valeram junto. Plano B (`@astrojs/vercel`) não foi necessário.
Repo ligado à Vercel por `vercel git connect` (funcionou).

## Variáveis de ambiente

Nenhuma ainda.

## Regras de execução

- Cada tarefa futura roda em worktree próprio em `/Users/rodrigobrag4/Atem/site-transgeneros-wt/t<n>`.
- Depois da T1, só o orquestrador commita.
- Texto em PT-BR, sem travessão, inclusive em comentário de código.

## Documentos

Ficam em `docs/`.
