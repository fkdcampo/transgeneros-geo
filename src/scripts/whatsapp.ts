// WhatsApp em 1 clique (decisao 9). Um disparo de whatsapp_click por clique, codigo fixo na sessao.
import { codigoLead, mensagem, origem, pagina } from './medicao/codigo';
import { CHAVES, CLICK_IDS_GOOGLE } from '../config/medicao';
import { clinica } from '../config/site';

export type Plataforma = 'android' | 'ios' | 'ios-app' | 'desktop';

const IN_APP = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|LinkedInApp/i;

/** Plataforma pelo user agent. iPad com UA de Mac conta como iOS pelo toque. */
export function plataforma(ua: string, toques = 0): Plataforma {
  if (/Android/i.test(ua)) return 'android';
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && toques > 1);
  if (ios) return IN_APP.test(ua) ? 'ios-app' : 'ios';
  return 'desktop';
}

export function urlWaMe(texto: string, numero = clinica.whatsapp): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

export function urlEsquema(texto: string, numero = clinica.whatsapp): string {
  return `whatsapp://send?phone=${numero}&text=${encodeURIComponent(texto)}`;
}

export function urlIntent(texto: string, numero = clinica.whatsapp): string {
  return `intent://send?phone=${numero}&text=${encodeURIComponent(texto)}#Intent;scheme=whatsapp;S.browser_fallback_url=${encodeURIComponent(urlWaMe(texto, numero))};end`;
}

/** URL de abertura por plataforma. No computador e o esquema disparado pelo iframe, com reserva wa.me. */
export function urlPorPlataforma(p: Plataforma, texto: string, numero = clinica.whatsapp): string {
  if (p === 'android') return urlIntent(texto, numero);
  if (p === 'ios') return urlWaMe(texto, numero);
  return urlEsquema(texto, numero);
}

function lerCookie(nome: string): string | undefined {
  const m = document.cookie.match(new RegExp('(?:^|; )' + nome + '=([^;]*)'));
  if (!m) return undefined;
  try { return decodeURIComponent(m[1]); } catch { return m[1]; }
}

/** Envio do clique para a API propria (T20). Sem await: nao atrasa a abertura do WhatsApp. */
export function enviarClique(payload: Record<string, unknown>): void {
  if (import.meta.env.PUBLIC_CLIQUE_API !== '1') return;
  try {
    let attr: Record<string, string | undefined> = {};
    let ids: Record<string, string | undefined> = {};
    try { attr = JSON.parse(sessionStorage.getItem(CHAVES.attr) || '{}') || {}; } catch {}
    try { ids = JSON.parse(localStorage.getItem(CHAVES.clickIds) || '{}') || {}; } catch {}
    let consentimento: unknown = { fonte: 'padrao' };
    const c = lerCookie('tc_consent');
    if (c) { try { consentimento = JSON.parse(c); } catch {} }
    const id = (k: string) => ids[k] || attr[k];
    const dados = {
      codigo_lead: payload.codigo_lead,
      cta_id: payload.cta_id,
      page_path: payload.page_path,
      landing_page: sessionStorage.getItem(CHAVES.landing) || attr.landing_page || location.pathname,
      utm_source: attr.utm_source,
      utm_medium: attr.utm_medium,
      utm_campaign: attr.utm_campaign,
      utm_content: attr.utm_content,
      utm_term: attr.utm_term,
      gclid: id('gclid'),
      gbraid: id('gbraid'),
      wbraid: id('wbraid'),
      fbclid: id('fbclid'),
      fbp: lerCookie('_fbp'),
      fbc: lerCookie('_fbc'),
      consentimento,
    };
    const json = JSON.stringify(dados);
    const ok = typeof navigator.sendBeacon === 'function' && navigator.sendBeacon('/api/clique', new Blob([json], { type: 'text/plain' }));
    if (!ok) void fetch('/api/clique', { method: 'POST', keepalive: true, body: json, headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
  } catch {}
}

function lerAttr(): Record<string, string | undefined> {
  try { return JSON.parse(sessionStorage.getItem(CHAVES.attr) || '{}') || {}; } catch { return {}; }
}

function landing(): string {
  try { return sessionStorage.getItem(CHAVES.landing) || lerAttr().landing_page || location.pathname; } catch { return location.pathname; }
}

function navegar(url: string) {
  const w = window as any;
  if (typeof w.__waNavegar === 'function') w.__waNavegar(url);
  else location.href = url;
}

function dispararIframe(url: string) {
  const f = document.createElement('iframe');
  f.hidden = true;
  f.setAttribute('aria-hidden', 'true');
  f.style.display = 'none';
  f.dataset.waIframe = '';
  f.src = url;
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 3000);
}

// Espera do app no computador. Se a pagina nao perder o foco nesse prazo, o app nao abriu.
export const ESPERA_APP_MS = 1500;

/** Abre a reserva wa.me em nova aba. Se o navegador bloquear a aba, segue na propria aba. */
function abrirReserva(url: string) {
  const w = window as any;
  if (typeof w.__waAbrirAba === 'function') { w.__waAbrirAba(url); return; }
  const aba = window.open(url, '_blank');
  if (aba) { try { aba.opener = null; } catch {} return; }
  navegar(url);
}

/** Computador: tenta o app pelo esquema e, sem perda de foco em ESPERA_APP_MS, abre wa.me em nova aba. */
export function abrirDesktop(esquema: string, reserva: string) {
  let saiu = false;
  const marcar = () => { saiu = true; };
  const aoVisibilidade = () => { if (document.hidden) saiu = true; };
  window.addEventListener('blur', marcar);
  document.addEventListener('visibilitychange', aoVisibilidade);
  dispararIframe(esquema);
  setTimeout(() => {
    window.removeEventListener('blur', marcar);
    document.removeEventListener('visibilitychange', aoVisibilidade);
    if (!saiu && !document.hidden) abrirReserva(reserva);
  }, ESPERA_APP_MS);
}

function aoClicar(e: MouseEvent) {
  // I6: link wa.me sem data-wa (vindo do conteúdo, em qualquer template) entra no mesmo fluxo, como conteudo_whatsapp.
  const a = (e.target as Element | null)?.closest?.('a[data-wa], a[href*="wa.me/"], a[href*="whatsapp.com/"]') as HTMLAnchorElement | null;
  if (!a) return;
  if (!('wa' in a.dataset)) { a.dataset.wa = ''; a.dataset.ctaId = 'conteudo_whatsapp'; }
  const ctaId = a.dataset.ctaId || 'cta_section';
  const idioma = a.dataset.idioma || document.documentElement.lang || 'pt-BR';
  const codigo = codigoLead();
  const texto = mensagem(ctaId, idioma, codigo);
  const attr = lerAttr();
  const payload = {
    event: 'whatsapp_click',
    cta_id: ctaId,
    page_path: location.pathname,
    origem: origem(),
    pagina: pagina(landing()),
    codigo_lead: codigo,
    utm_source: attr.utm_source,
    utm_medium: attr.utm_medium,
    utm_campaign: attr.utm_campaign,
    utm_content: attr.utm_content,
    utm_term: attr.utm_term,
    gclid_present: CLICK_IDS_GOOGLE.some((k) => attr[k]),
  };
  const w = window as any;
  (w.dataLayer = w.dataLayer || []).push(payload);
  enviarClique(payload);

  const p = plataforma(navigator.userAgent, navigator.maxTouchPoints || 0);
  const url = urlPorPlataforma(p, texto);
  if (p === 'ios') { a.href = url; return; }
  e.preventDefault();
  if (p === 'desktop') {
    abrirDesktop(url, urlWaMe(texto));
    return;
  }
  navegar(url);
}

if (typeof document !== 'undefined') document.addEventListener('click', aoClicar);
