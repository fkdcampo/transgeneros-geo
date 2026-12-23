// Banner de consentimento (decisao 11) e gravacao das chaves persistentes com aceite (decisao 10).
import { COOKIE_CONSENTIMENTO, CHAVES, CLICK_IDS, NEGADO, CONCEDIDO } from '../config/medicao';

type Sinais = Record<keyof typeof NEGADO, 'granted' | 'denied'>;
const w = window as any;
const banner = document.getElementById('banner-consentimento');

function temCookie(): boolean {
  return new RegExp(`(?:^|; )${COOKIE_CONSENTIMENTO}=`).test(document.cookie);
}

// Mesma regra do MedicaoHead: copia a atribuicao da sessao para as chaves persistentes.
function gravarPersistentes() {
  try {
    const j = sessionStorage.getItem(CHAVES.attr);
    if (!j) return;
    const a = JSON.parse(j);
    localStorage.setItem(CHAVES.attrLast, j);
    const c = JSON.parse(localStorage.getItem(CHAVES.clickIds) || '{}');
    let h = false;
    for (const k of CLICK_IDS) if (a[k]) { c[k] = a[k]; h = true; }
    if (h) { c.ts = Date.now(); localStorage.setItem(CHAVES.clickIds, JSON.stringify(c)); }
  } catch (e) { /* armazenamento indisponivel */ }
}

function apagarPersistentes() {
  try { localStorage.removeItem(CHAVES.attrLast); localStorage.removeItem(CHAVES.clickIds); } catch (e) { /* armazenamento indisponivel */ }
}

function escolher(aceito: boolean) {
  const s: Sinais = { ...(aceito ? CONCEDIDO : NEGADO) };
  const valor = encodeURIComponent(JSON.stringify({ ...s, v: 1, ts: new Date().toISOString() }));
  document.cookie = `${COOKIE_CONSENTIMENTO}=${valor}; max-age=${180 * 86400}; path=/; SameSite=Lax; Secure`;
  w.dataLayer = w.dataLayer || [];
  if (typeof w.gtag === 'function') w.gtag('consent', 'update', s);
  w.clarity?.('consentv2', { ad_Storage: s.ad_storage, analytics_Storage: s.analytics_storage });
  w.dataLayer.push({ event: 'consent_update' });
  // Aceite grava as chaves persistentes em qualquer fuso (fora da regiao negada o head ja gravou; regravar e idempotente).
  // Recusa apaga as duas chaves (revisao v1, item 3).
  if (aceito) gravarPersistentes();
  else apagarPersistentes();
  if (banner) banner.hidden = true;
}

if (banner) {
  if (!temCookie()) banner.hidden = false;
  banner.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('[data-consentimento]');
    if (b) escolher(b.getAttribute('data-consentimento') === 'aceitar');
  });
  document.getElementById('preferencias-cookies')?.addEventListener('click', () => { banner.hidden = false; });
}
