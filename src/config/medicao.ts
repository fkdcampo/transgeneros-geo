// Configuracao da medicao do site (decisoes 10 e 11 do plano).
// Contrato de eventos: clientes-vertice/teste-transgeneros/gtm/dicionario-eventos-2026-10.md (versao 2026-10-13 mais o adendo de 2026-10).

export const GTM_ID = 'GTM-TS9Z9C5J';
// Container do site de testes transgeneros.online (GA4 G-9YFR2WJ5HQ dentro dele).
export const GTM_ID_TESTE = 'GTM-MB3PPN3Z';
// O GTM so carrega nestes hosts, ou com gtm_debug na URL, ou com sessionStorage.tc_debug === '1'.
export const HOST_PRODUCAO = 'www.transgeneros.com.br';
export const HOST_TESTE = 'transgeneros.online';

// Regioes com consentimento negado por padrao (UE, EEE, Reino Unido e Suica).
export const REGIOES_NEGADAS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT',
  'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
] as const;

// Fusos dos paises de REGIOES_NEGADAS que nao comecam com Europe/ (revisao v1, item 2).
// Regra conservadora: todo Europe/* conta como regiao negada (inclusive Moscow, Istanbul, Kiev),
// e esta lista acrescenta os fusos de fora do prefixo: ilhas, enclaves e regioes ultraperifericas da UE.
export const FUSOS_NEGADOS_EXTRA = [
  'Atlantic/Reykjavik', 'Atlantic/Canary', 'Atlantic/Madeira', 'Atlantic/Azores', 'Atlantic/Faroe', 'Atlantic/Jan_Mayen',
  'Asia/Nicosia', 'Asia/Famagusta', 'Africa/Ceuta', 'Arctic/Longyearbyen',
  'America/Guadeloupe', 'America/Martinique', 'America/Cayenne', 'America/Marigot', 'Indian/Reunion', 'Indian/Mayotte',
] as const;

/** Fuso de pais com consentimento negado por padrao. */
export function fusoNegado(tz: string): boolean {
  return tz.startsWith('Europe/') || (FUSOS_NEGADOS_EXTRA as readonly string[]).includes(tz);
}

export const NEGADO = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
} as const;

export const CONCEDIDO = {
  ad_storage: 'granted',
  ad_user_data: 'granted',
  ad_personalization: 'granted',
  analytics_storage: 'granted',
} as const;

// Padrao para o resto do mundo (fora de REGIOES_NEGADAS).
export const PADRAO_RESTO = CONCEDIDO;
// Linha de troca: para negar no mundo todo, use a linha abaixo no lugar da de cima.
// export const PADRAO_RESTO = NEGADO;

export const ESPERA_UPDATE_MS = 500;
export const COOKIE_CONSENTIMENTO = 'tc_consent';

// Chaves de armazenamento.
export const CHAVES = {
  attr: 'tc_attr',
  landing: 'tc_landing',
  leadId: 'tc_lead_id',
  lpSent: 'tc_lp_sent',
  debug: 'tc_debug',
  attrLast: 'tc_attr_last',
  clickIds: 'tc_click_ids',
} as const;
export const VALIDADE_CLICK_IDS_DIAS = 90;

export const PARAMS_ATRIBUICAO = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid'] as const;
export const CLICK_IDS = ['gclid', 'gbraid', 'wbraid', 'fbclid'] as const;
export const CLICK_IDS_GOOGLE = ['gclid', 'gbraid', 'wbraid'] as const;
export const UTM_SOURCE_META = ['facebook', 'instagram', 'meta', 'fb', 'ig'] as const;

// Mapa de PAG: o caminho que contem o trecho recebe o codigo. Testado na ordem.
export const MAPA_PAG: ReadonlyArray<readonly [string, string]> = [
  ['feminizacao-facial', 'FFS'],
  ['feminizacao-corporal', 'CORP'],
  ['redesignacao', 'RED'],
  ['contato', 'CONT'],
  ['portugal', 'PORT'],
  ['italia', 'ITAL'],
  ['france', 'FRAN'],
  ['espana', 'ESPA'],
  ['deutschland', 'DEUT'],
  ['schweiz', 'SCHW'],
  ['england', 'ENGL'],
];
export const PAG_HOME = 'HOME';
export const PAG_FALLBACK = 'PAG';
export const REGEX_CODIGO = /^\[[GMO]-[A-Z]{2,5}-\d{5}\]$/;

export const ROTULO_CODIGO = 'Código:';

// Como o codigo entra na mensagem do WhatsApp (pedido do Head, 21/10).
// invisivel: texto base seguido do codigo em caracteres de largura zero (src/lib/codigo-invisivel.ts).
// visivel: texto base, linha em branco e "Código: [X-PAG-NNNNN]", como antes.
export type ModoCodigo = 'invisivel' | 'visivel';
export const MODO_CODIGO: ModoCodigo = 'invisivel';

export type IdiomaMedicao = 'pt-BR' | 'pt-PT' | 'it' | 'en' | 'es' | 'fr' | 'de';

// Texto unico por idioma, igual para todos os botoes (pedido do Head, 15/10). O codigo entra depois.
const PT = 'Olá, vim do site e gostaria de saber mais sobre os procedimentos da Transgender.';
export const TEXTOS: Record<IdiomaMedicao, string> = {
  'pt-BR': PT,
  'pt-PT': PT,
  it: 'Ciao, vengo dal sito e vorrei saperne di più sugli interventi della Transgender.',
  en: "Hello, I came from the website and would like to know more about Transgender's procedures.",
  es: 'Hola, vengo del sitio web y me gustaría saber más sobre los procedimientos de Transgender.',
  fr: "Bonjour, je viens du site et j'aimerais en savoir plus sur les interventions de Transgender.",
  de: 'Hallo, ich komme von der Website und möchte mehr über die Eingriffe von Transgender erfahren.',
};

// cta_id fixos. card_appointment_<cidade> e tratado por prefixo.
export const CTA_FIXOS = [
  'floating_button', 'cta_section', 'contato_contato_geral', 'hero_mensagem', 'contato_duvidas',
  'contato_agendar_consulta', 'contato_consulta_video', 'contato_virtual_video', 'header_agendar',
  'hero_agendar', 'procedimento_agendar', 'internacional_lisboa', 'internacional_avaliacao',
  // I6: link de WhatsApp escrito dentro de src/content, convertido pelo renderizador (src/lib/paginas/md.ts).
  'conteudo_whatsapp',
] as const;
export const PREFIXO_CARD_CIDADE = 'card_appointment_';

export const CTA_IDS = [...CTA_FIXOS, `${PREFIXO_CARD_CIDADE}<cidade>`] as const;
