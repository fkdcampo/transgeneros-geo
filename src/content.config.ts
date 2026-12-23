// Coleções de conteúdo (decisão 14). Toda entrada tem idioma, rota, chave e rascunho.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// I1: 'en' entra para o site em inglês (/en); 'en-GB' segue para a landing da Inglaterra.
const idiomas = z.enum(['pt-BR', 'it', 'en', 'pt-PT', 'fr', 'es', 'de', 'de-CH', 'en-GB']);
const base = {
  idioma: idiomas,
  rota: z.string().startsWith('/'),
  chave: z.string(),
  rascunho: z.boolean().default(false),
  // I1: arquivo de exemplo com texto provisório, que a equipe de tradução substitui.
  provisorio: z.boolean().optional(),
};
const faq = z.array(z.object({ pergunta: z.string(), resposta: z.string() })).optional();
const md = (pasta: string) => glob({ pattern: '**/*.md', base: `./src/content/${pasta}` });
const yaml = (pasta: string) => glob({ pattern: '**/*.{yaml,yml}', base: `./src/content/${pasta}` });
const secoes = z.record(z.string(), z.any());

const paginas = defineCollection({
  loader: md('paginas'),
  schema: ({ image }) => z.object({
    ...base,
    layout: z.enum(['conteudo', 'landing', 'home', 'home-it', 'equipe', 'contato', 'internacional', 'indicacoes']),
    titulo: z.string(),
    descricao: z.string(),
    h1: z.string(),
    resumo: z.string().optional(),
    faq,
    imagemHero: image().optional(),
    atualizadoEm: z.coerce.date(),
  }),
});

const procedimentos = defineCollection({
  loader: md('procedimentos'),
  schema: ({ image }) => z.object({
    ...base,
    slug: z.string(),
    nome: z.string(),
    ordem: z.number().int(),
    titulo: z.string(),
    descricao: z.string(),
    h1: z.string(),
    resumo: z.string().optional(),
    faq,
    imagemHero: image().optional(),
  }),
});

const blog = defineCollection({
  // T16: id pelo nome do arquivo; o padrão usa o campo slug e colide entre pt-BR e it.
  loader: glob({ pattern: '**/*.md', base: './src/content/blog', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: ({ image }) => z.object({
    ...base,
    slug: z.string(),
    tipo: z.enum(['noticia', 'artigo']),
    titulo: z.string(),
    descricao: z.string(),
    data: z.coerce.date(),
    atualizadoEm: z.coerce.date().optional(),
    autor: z.string(),
    h1: z.string().optional(),
    capa: image().optional(),
    capaAlt: z.string().optional(),
    rotaOriginal: z.string(),
  }),
});

// Páginas estruturadas: YAML por seções.
const estruturada = (pasta: string) => defineCollection({
  loader: yaml(pasta),
  schema: z.object({ ...base, titulo: z.string(), descricao: z.string(), secoes }),
});

// Listas em YAML: um arquivo por item ou por grupo.
const lista = (pasta: string, extra: Record<string, z.ZodTypeAny> = {}) => defineCollection({
  loader: yaml(pasta),
  schema: z.object({ ...base, itens: z.array(z.record(z.string(), z.any())), ...extra }),
});

export const collections = {
  paginas,
  procedimentos,
  blog,
  home: estruturada('home'),
  contato: estruturada('contato'),
  internacional: estruturada('internacional'),
  equipe: lista('equipe'),
  depoimentos: lista('depoimentos'),
  videos: lista('videos'),
  indicacoes: lista('indicacoes'),
  locais: lista('locais'),
  publicacoes: lista('publicacoes'),
  imprensa: lista('imprensa', { publicado: z.boolean() }),
};
