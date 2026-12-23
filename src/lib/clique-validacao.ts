// Validacao pura do clique guardado (T20, decisao 12). Sem dependencia de ambiente, importavel pelos testes.

export const REGEX_CODIGO = /^\[[GMO]-[A-Z]{2,5}-[0-9]{5}\]$/;
export const LIMITE_CORPO = 4096;

// Lista branca de chaves e tamanho maximo de cada uma.
export const LIMITES: Record<string, number> = {
  codigo_lead: 20,
  cta_id: 60,
  page_path: 300,
  landing_page: 300,
  utm_source: 200,
  utm_medium: 200,
  utm_campaign: 200,
  utm_content: 200,
  utm_term: 200,
  gclid: 300,
  gbraid: 300,
  wbraid: 300,
  fbclid: 300,
  fbp: 100,
  fbc: 400,
};

export const IDS_ANUNCIO = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'fbp', 'fbc'] as const;

export const PAISES_CONSENTIMENTO = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT',
  'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
];

const SINAIS = ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage'];

export type Clique = Record<string, string | Record<string, string> | undefined> & {
  codigo_lead: string;
  consentimento?: Record<string, string>;
  pais?: string;
};

/** Consentimento reduzido aos sinais conhecidos, mais fonte e v. */
export function limparConsentimento(c: unknown): Record<string, string> | undefined {
  if (!c || typeof c !== 'object' || Array.isArray(c)) return undefined;
  const o = c as Record<string, unknown>;
  const r: Record<string, string> = {};
  for (const k of [...SINAIS, 'fonte', 'v']) {
    const v = o[k];
    if (typeof v === 'string' || typeof v === 'number') r[k] = String(v).slice(0, 40);
  }
  return Object.keys(r).length ? r : undefined;
}

/** Pais pelo header, so 2 letras maiusculas. */
export function limparPais(p: unknown): string | undefined {
  const s = typeof p === 'string' ? p.trim().toUpperCase() : '';
  return /^[A-Z]{2}$/.test(s) ? s : undefined;
}

/** Valida e trunca. Devolve null se o codigo nao casar. */
export function validarClique(entrada: unknown, paisHeader?: unknown): Clique | null {
  if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) return null;
  const o = entrada as Record<string, unknown>;
  const codigo = typeof o.codigo_lead === 'string' ? o.codigo_lead.trim() : '';
  if (!REGEX_CODIGO.test(codigo)) return null;
  const r: Clique = { codigo_lead: codigo };
  for (const [k, max] of Object.entries(LIMITES)) {
    if (k === 'codigo_lead') continue;
    const v = o[k];
    if (typeof v === 'string' && v.trim()) r[k] = v.trim().slice(0, max);
  }
  const c = limparConsentimento(o.consentimento);
  if (c) r.consentimento = c;
  const pais = limparPais(paisHeader);
  if (pais) r.pais = pais;
  return aplicarRegraPais(r);
}

/** Nos paises da lista, sem ad_user_data granted, os IDs de anuncio nao sao gravados.
 *  Sem header de pais a regra e de falha fechada (revisao v1, item 11): trata como pais da lista. */
export function aplicarRegraPais(r: Clique): Clique {
  if (r.pais && !PAISES_CONSENTIMENTO.includes(r.pais)) return r;
  if (r.consentimento?.ad_user_data === 'granted') return r;
  for (const k of IDS_ANUNCIO) delete r[k];
  return r;
}

/** Corpo bruto (text/plain ou json) para objeto. Acima do limite ou invalido vira null. */
export function lerCorpo(bruto: unknown): unknown {
  if (bruto && typeof bruto === 'object' && !(bruto instanceof Uint8Array)) {
    return JSON.stringify(bruto).length > LIMITE_CORPO ? null : bruto;
  }
  let s = '';
  if (typeof bruto === 'string') s = bruto;
  else if (bruto instanceof Uint8Array) s = new TextDecoder().decode(bruto);
  else return null;
  if (new TextEncoder().encode(s).length > LIMITE_CORPO) return null;
  try { return JSON.parse(s); } catch { return null; }
}

// Origens aceitas pelo /api/clique (revisao v1, item 4).
export const ORIGENS_SITE = ['https://www.transgeneros.com.br', 'https://transgeneros.com.br', 'https://site-transgeneros.vercel.app'];
// Previews do time atem2: https://site-transgeneros-<hash ou git-branch>-atem2.vercel.app
const PREVIEW = /^https:\/\/site-transgeneros-[a-z0-9-]+-atem2\.vercel\.app$/;

function origemDe(v: unknown): string | null {
  if (typeof v !== 'string' || !v) return null;
  try { return new URL(v).origin; } catch { return null; }
}

/** Aceita so Origin, ou na falta dele Referer, do proprio site. */
export function origemPermitida(origin: unknown, referer: unknown): boolean {
  const o = origemDe(origin) ?? origemDe(referer);
  return !!o && (ORIGENS_SITE.includes(o) || PREVIEW.test(o));
}
