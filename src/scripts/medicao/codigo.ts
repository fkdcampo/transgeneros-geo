// Codigo de origem do lead [X-PAG-NNNNN] e mensagem do WhatsApp. Usado pela T8.
// Regras: dicionario-eventos-2026-10.md, secao 4, mais o adendo de 2026-10.
import {
  CHAVES, CLICK_IDS_GOOGLE, MAPA_PAG, MODO_CODIGO, PAG_FALLBACK, PAG_HOME,
  ROTULO_CODIGO, TEXTOS, UTM_SOURCE_META, type IdiomaMedicao, type ModoCodigo,
} from '../../config/medicao';
import { codificar } from '../../lib/codigo-invisivel';

export type Atribuicao = Record<string, string | undefined>;

function ler(chave: string): string | null {
  try { return sessionStorage.getItem(chave); } catch { return null; }
}

function attrSessao(): Atribuicao | null {
  const bruto = ler(CHAVES.attr);
  if (!bruto) return null;
  try { return JSON.parse(bruto); } catch { return null; }
}

/** Origem G, M ou O a partir dos parametros guardados. Google testado primeiro. */
export function origemDe(attr: Atribuicao | null | undefined): 'G' | 'M' | 'O' {
  if (!attr) return 'O';
  const fonte = (attr.utm_source || '').toLowerCase();
  if (CLICK_IDS_GOOGLE.some((k) => attr[k]) || fonte === 'google') return 'G';
  if (attr.fbclid || (UTM_SOURCE_META as readonly string[]).includes(fonte)) return 'M';
  return 'O';
}

/** Origem da sessao atual (tc_attr). */
export function origem(): 'G' | 'M' | 'O' {
  return origemDe(attrSessao());
}

/** Codigo de 2 a 5 letras da pagina. */
export function pagina(path: string): string {
  const p = (path || '/').split(/[?#]/)[0].toLowerCase().replace(/\/+$/, '');
  if (p === '') return PAG_HOME;
  for (const [trecho, codigo] of MAPA_PAG) if (p.includes(trecho)) return codigo;
  const ultimo = p.split('/').pop() || '';
  const letras = ultimo.normalize('NFD').replace(/[^a-z]/g, '').toUpperCase().slice(0, 4);
  return letras.length >= 2 ? letras : PAG_FALLBACK;
}

export function montarCodigo(o: string, pag: string, numero: string): string {
  return `[${o}-${pag}-${numero}]`;
}

function numeroSessao(): string {
  let n = ler(CHAVES.leadId);
  if (!n || !/^\d{5}$/.test(n)) {
    n = String(10000 + Math.floor(Math.random() * 90000));
    try { sessionStorage.setItem(CHAVES.leadId, n); } catch { /* sem armazenamento */ }
  }
  return n;
}

function landing(): string {
  return ler(CHAVES.landing) || attrSessao()?.landing_page || location.pathname;
}

/** Codigo completo da sessao. Sorteia os 5 digitos no primeiro uso e os mantem na sessao. */
export function codigoLead(): string {
  return montarCodigo(origem(), pagina(landing()), numeroSessao());
}

/** Texto base no idioma, sem o codigo. Unico para todos os cta_id, inclusive card_appointment_<cidade>. */
export function textoBase(_ctaId: string, idioma: string): string {
  // I6: variante regional sem texto próprio (de-CH, en-GB) usa o do idioma base.
  const base = idioma.split('-')[0];
  return TEXTOS[(idioma in TEXTOS ? idioma : base in TEXTOS ? base : 'pt-BR') as IdiomaMedicao];
}

/** Mensagem completa. Invisivel: texto base com o codigo em largura zero colado ao fim.
 *  Visivel: texto base mais "\n\nCódigo: [X-PAG-NNNNN]". */
export function mensagem(ctaId: string, idioma: string, codigo: string = codigoLead(), modo: ModoCodigo = MODO_CODIGO): string {
  if (modo === 'invisivel') return `${textoBase(ctaId, idioma)}${codificar(codigo)}`;
  return `${textoBase(ctaId, idioma)}\n\n${ROTULO_CODIGO} ${codigo}`;
}

/** Campos do evento whatsapp_click, como no dicionario. Utm ausente fica undefined. */
export function camposWhatsapp(ctaId: string): Record<string, unknown> {
  const a = attrSessao() || {};
  const codigo = codigoLead();
  return {
    event: 'whatsapp_click',
    cta_id: ctaId,
    page_path: location.pathname,
    origem: origemDe(a),
    pagina: pagina(landing()),
    codigo_lead: codigo,
    utm_source: a.utm_source,
    utm_medium: a.utm_medium,
    utm_campaign: a.utm_campaign,
    utm_content: a.utm_content,
    utm_term: a.utm_term,
    gclid_present: CLICK_IDS_GOOGLE.some((k) => a[k]),
  };
}
