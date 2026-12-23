// C5: rótulos de interface do blog e dos artigos. I1: os 6 idiomas do site.
import { defDe, type IdiomaSite } from '../../i18n/idiomas';
import { rotaEm } from '../../i18n/equivalentes';
export const rotulos = {
  'pt-BR': {
    selo: 'Notícias', h1Blog: 'Blog', introBlog: 'Notícias e novidades do Transgender Center Brazil.',
    aba: 'Notícias', destaque: 'Destaque', lerMais: 'Ler mais', recolher: 'Recolher', completo: 'Ler Artigo Completo →',
    h1Artigos: 'Artigos', introArtigos: 'Artigos e guias sobre cirurgia de afirmação de gênero.', lerArtigo: 'Ler mais',
    inicio: 'Início', voltarBlog: 'Voltar ao Blog', voltarArtigos: 'Voltar aos artigos', listaArtigos: 'Artigos',
    leitura: (m: number) => `${m} min de leitura`, compartilhar: 'Compartilhar', copiado: 'Link copiado',
    autorLink: 'Conheça mais sobre o Dr. Martins →', relNoticias: 'Notícias Relacionadas', relArtigos: 'Artigos Relacionados',
    cta: 'Quer conversar sobre o seu caso?', ctaTexto: 'Fale com a equipe pelo WhatsApp e agende a sua consulta.', botao: 'Agendar consulta',
    pagina: 'Página', drMartins: '/dr-martins',
  },
  it: {
    selo: 'Notizie', h1Blog: 'Blog', introBlog: 'Notizie e novità del Transgender Center Brazil.',
    aba: 'Notizie', destaque: 'In evidenza', lerMais: 'Leggi di più', recolher: 'Comprimi', completo: "Leggi l'articolo completo →",
    h1Artigos: 'Articoli', introArtigos: 'Articoli e guide sulla chirurgia di affermazione di genere.', lerArtigo: 'Leggi di più',
    inicio: 'Home', voltarBlog: 'Torna al Blog', voltarArtigos: 'Torna agli articoli', listaArtigos: 'Articoli',
    leitura: (m: number) => `${m} min di lettura`, compartilhar: 'Condividi', copiado: 'Link copiato',
    autorLink: 'Scopri di più sul Dr. Martins →', relNoticias: 'Notizie Correlate', relArtigos: 'Articoli Correlati',
    cta: 'Vuoi parlare del tuo caso?', ctaTexto: 'Scrivi al team su WhatsApp e prenota la tua visita.', botao: 'Prenota una visita',
    pagina: 'Pagina', drMartins: '/it/dr-martins',
  },
  en: {
    selo: 'News', h1Blog: 'Blog', introBlog: 'News and updates from Transgender Center Brazil.',
    aba: 'News', destaque: 'Featured', lerMais: 'Read more', recolher: 'Collapse', completo: 'Read Full Article →',
    h1Artigos: 'Articles', introArtigos: 'Articles and guides on gender affirmation surgery.', lerArtigo: 'Read more',
    inicio: 'Home', voltarBlog: 'Back to Blog', voltarArtigos: 'Back to articles', listaArtigos: 'Articles',
    leitura: (m: number) => `${m} min read`, compartilhar: 'Share', copiado: 'Link copied',
    autorLink: 'Learn more about Dr. Martins →', relNoticias: 'Related News', relArtigos: 'Related Articles',
    cta: 'Would you like to talk about your case?', ctaTexto: 'Message the team on WhatsApp and book your consultation.', botao: 'Book a consultation',
    pagina: 'Page', drMartins: rotaEm('/dr-martins', 'en'),
  },
  es: {
    selo: 'Noticias', h1Blog: 'Blog', introBlog: 'Noticias y novedades de Transgender Center Brazil.',
    aba: 'Noticias', destaque: 'Destacado', lerMais: 'Leer más', recolher: 'Contraer', completo: 'Leer artículo completo →',
    h1Artigos: 'Artículos', introArtigos: 'Artículos y guías sobre cirugía de afirmación de género.', lerArtigo: 'Leer más',
    inicio: 'Inicio', voltarBlog: 'Volver al Blog', voltarArtigos: 'Volver a los artículos', listaArtigos: 'Artículos',
    leitura: (m: number) => `${m} min de lectura`, compartilhar: 'Compartir', copiado: 'Enlace copiado',
    autorLink: 'Conozca más sobre el Dr. Martins →', relNoticias: 'Noticias Relacionadas', relArtigos: 'Artículos Relacionados',
    cta: '¿Quieres hablar sobre tu caso?', ctaTexto: 'Escribe al equipo por WhatsApp y agenda tu consulta.', botao: 'Agendar consulta',
    pagina: 'Página', drMartins: rotaEm('/dr-martins', 'es'),
  },
  fr: {
    selo: 'Actualités', h1Blog: 'Blog', introBlog: 'Actualités et nouveautés du Transgender Center Brazil.',
    aba: 'Actualités', destaque: 'À la Une', lerMais: 'Lire plus', recolher: 'Réduire', completo: "Lire l'article complet →",
    h1Artigos: 'Articles', introArtigos: "Articles et guides sur la chirurgie d'affirmation de genre.", lerArtigo: 'Lire plus',
    inicio: 'Accueil', voltarBlog: 'Retour au blog', voltarArtigos: 'Retour aux articles', listaArtigos: 'Articles',
    leitura: (m: number) => `${m} min de lecture`, compartilhar: 'Partager', copiado: 'Lien copié',
    autorLink: 'En savoir plus sur le Dr. Martins →', relNoticias: 'Actualités Liées', relArtigos: 'Articles Liés',
    cta: 'Vous souhaitez parler de votre cas ?', ctaTexto: "Écrivez à l'équipe sur WhatsApp et prenez rendez-vous.", botao: 'Prendre rendez-vous',
    pagina: 'Page', drMartins: rotaEm('/dr-martins', 'fr'),
  },
  de: {
    selo: 'Nachrichten', h1Blog: 'Blog', introBlog: 'Nachrichten und Neuigkeiten vom Transgender Center Brazil.',
    aba: 'Nachrichten', destaque: 'Hervorgehoben', lerMais: 'Mehr lesen', recolher: 'Einklappen', completo: 'Vollständigen Artikel lesen →',
    h1Artigos: 'Artikel', introArtigos: 'Artikel und Ratgeber zur geschlechtsangleichenden Chirurgie.', lerArtigo: 'Mehr lesen',
    inicio: 'Startseite', voltarBlog: 'Zurück zum Blog', voltarArtigos: 'Zurück zu den Artikeln', listaArtigos: 'Artikel',
    leitura: (m: number) => `${m} Min. Lesezeit`, compartilhar: 'Teilen', copiado: 'Link kopiert',
    autorLink: 'Mehr über Dr. Martins erfahren →', relNoticias: 'Verwandte Nachrichten', relArtigos: 'Verwandte Artikel',
    cta: 'Möchten Sie über Ihren Fall sprechen?', ctaTexto: 'Schreiben Sie dem Team per WhatsApp und vereinbaren Sie Ihren Termin.', botao: 'Termin vereinbaren',
    pagina: 'Seite', drMartins: rotaEm('/dr-martins', 'de'),
  },
};

const MESES: Record<IdiomaSite, string[]> = {
  'pt-BR': ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
};
/** "20 de fevereiro, 2026", como o Lovable mostra no post. */
export function dataLonga(d: Date, idioma: IdiomaSite): string {
  const m = MESES[idioma][d.getUTCMonth()];
  const dia = d.getUTCDate(); const ano = d.getUTCFullYear();
  if (idioma === 'pt-BR') return `${dia} de ${m}, ${ano}`;
  if (idioma === 'es') return `${dia} de ${m} de ${ano}`;
  if (idioma === 'en') return `${dia} ${m} ${ano}`;
  if (idioma === 'de') return `${dia}. ${m} ${ano}`;
  return `${dia} ${m} ${ano}`;
}
/** "21 de fev. de 2026", como o Lovable mostra nos cartões do blog. */
export function dataCurta(d: Date, idioma: IdiomaSite): string {
  return d.toLocaleDateString(idioma === 'pt-BR' || idioma === 'it' ? idioma : defDe(idioma).locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
export function minutosLeitura(corpo = ''): number {
  return Math.max(1, Math.ceil(corpo.split(/\s+/).filter(Boolean).length / 200));
}
