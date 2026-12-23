// I1: textos de interface das páginas dedicadas, nos 6 idiomas do site. O conteúdo editorial mora em
// src/content; aqui só o que a página põe em volta dele (cartões, rótulos, botões, títulos de reserva).
// pt-BR e it são os textos que já estavam em src/pages; en, es, fr e de seguem o Lovable onde ele tinha a chave
// (dicionários i18next do bundle de 2026-10-15) e o CFM 2.336/2023 (sem "especialista", superlativo, tempo de carreira).
import type { IdiomaSite } from './idiomas';

type PorIdioma<T> = Record<IdiomaSite, T>;

export const textosContato: PorIdioma<{
  tituloReserva: string; descricaoReserva: string;
  h1: string; intro: string; waTitulo: string; waIntro: string;
  cards: { cta: string; titulo: string; texto: string }[];
  info: string; tel: string; email: string; end: string; hor: string; mapa: string;
  virtTitulo: string; virtTexto: string; virtBotao: string;
}> = {
  'pt-BR': {
    tituloReserva: 'Contato e Agendamento | Transgender Center Brazil',
    descricaoReserva: 'Fale com o Transgender Center Brazil pelo WhatsApp +55 47 99753-9629 ou por e-mail. Consulta presencial em Blumenau, SC, ou consulta por vídeo.',
    h1: 'Entre em Contato', intro: 'Estamos aqui para ajudar você em sua jornada. Entre em contato conosco para agendar uma consulta ou tirar suas dúvidas.',
    waTitulo: 'Entre em Contato pelo WhatsApp', waIntro: 'Escolha a opção que melhor atende sua necessidade e fale diretamente com nossa equipe',
    cards: [
      { cta: 'contato_duvidas', titulo: 'Dúvidas', texto: 'Tire suas dúvidas sobre procedimentos' },
      { cta: 'contato_agendar_consulta', titulo: 'Agendar Consulta', texto: 'Marque sua consulta presencial' },
      { cta: 'contato_consulta_video', titulo: 'Consulta por Vídeo', texto: 'Atendimento online para pacientes à distância' },
      { cta: 'contato_contato_geral', titulo: 'Contato Geral', texto: 'Fale diretamente com nossa equipe' },
    ],
    info: 'Informações de Contato', tel: 'Telefone', email: 'E-mail', end: 'Endereço', hor: 'Horário de Atendimento', mapa: 'Abrir no mapa',
    virtTitulo: 'Diretrizes para Consulta Virtual', virtTexto: 'Seguimos as regras e diretrizes do Conselho Federal de Medicina e implementamos consultas online com a criação de prontuário eletrônico.', virtBotao: 'Agendar Consulta por Vídeo',
  },
  it: {
    tituloReserva: 'Contatti | Transgender Center Brazil',
    descricaoReserva: 'Contatta il Transgender Center Brazil su WhatsApp o via e-mail.',
    h1: 'Contattaci', intro: 'Il nostro team è pronto a rispondere alle tue domande e ad accompagnarti nel tuo percorso.',
    waTitulo: 'Contattaci su WhatsApp', waIntro: "Scegli l'opzione più adatta e parla direttamente con il nostro team",
    cards: [
      { cta: 'contato_duvidas', titulo: 'Domande', texto: 'Chiarisci i tuoi dubbi sugli interventi' },
      { cta: 'contato_agendar_consulta', titulo: 'Prenota una visita', texto: 'Fissa una visita in presenza' },
      { cta: 'contato_consulta_video', titulo: 'Visita in videochiamata', texto: 'Consulenza online per chi vive lontano' },
      { cta: 'contato_contato_geral', titulo: 'Contatto generale', texto: 'Parla direttamente con il nostro team' },
    ],
    info: 'Informazioni di contatto', tel: 'Telefono', email: 'E-mail', end: 'Indirizzo', hor: 'Orari', mapa: 'Apri nella mappa',
    virtTitulo: 'Linee guida per la visita online', virtTexto: 'Seguiamo le regole del Conselho Federal de Medicina brasiliano e svolgiamo visite online con cartella clinica elettronica.', virtBotao: 'Prenota una visita in videochiamata',
  },
  en: {
    tituloReserva: 'Contact | Transgender Center Brazil',
    descricaoReserva: 'Contact Transgender Center Brazil on WhatsApp or by e-mail.',
    h1: 'Get in Touch', intro: 'We are here to help you on your journey. Contact us to book a consultation or ask your questions.',
    waTitulo: 'Contact Us on WhatsApp', waIntro: 'Choose the option that best suits your needs and talk directly to our team',
    cards: [
      { cta: 'contato_duvidas', titulo: 'Questions', texto: 'Ask your questions about procedures' },
      { cta: 'contato_agendar_consulta', titulo: 'Book a consultation', texto: 'Book your in-person consultation' },
      { cta: 'contato_consulta_video', titulo: 'Video Consultation', texto: 'Online consultation for patients who live far away' },
      { cta: 'contato_contato_geral', titulo: 'General Contact', texto: 'Talk directly to our team' },
    ],
    info: 'Contact Information', tel: 'Phone', email: 'E-mail', end: 'Address', hor: 'Opening Hours', mapa: 'Open in map',
    virtTitulo: 'Guidelines for Online Consultations', virtTexto: 'We follow the rules and guidelines of the Brazilian Federal Council of Medicine (Conselho Federal de Medicina) and hold online consultations with an electronic medical record.', virtBotao: 'Book a Video Consultation',
  },
  es: {
    tituloReserva: 'Contacto | Transgender Center Brazil',
    descricaoReserva: 'Contacta con Transgender Center Brazil por WhatsApp o por correo electrónico.',
    h1: 'Contáctanos', intro: 'Estamos aquí para ayudarte en tu camino. Contáctanos para agendar una consulta o resolver tus dudas.',
    waTitulo: 'Contáctanos por WhatsApp', waIntro: 'Elige la opción que mejor se adapte a lo que necesitas y habla directamente con nuestro equipo',
    cards: [
      { cta: 'contato_duvidas', titulo: 'Dudas', texto: 'Resuelve tus dudas sobre los procedimientos' },
      { cta: 'contato_agendar_consulta', titulo: 'Agendar consulta', texto: 'Agenda tu consulta presencial' },
      { cta: 'contato_consulta_video', titulo: 'Consulta por Video', texto: 'Atención en línea para pacientes a distancia' },
      { cta: 'contato_contato_geral', titulo: 'Contacto General', texto: 'Habla directamente con nuestro equipo' },
    ],
    info: 'Información de Contacto', tel: 'Teléfono', email: 'Correo electrónico', end: 'Dirección', hor: 'Horario de Atención', mapa: 'Abrir en el mapa',
    virtTitulo: 'Directrices para la Consulta Virtual', virtTexto: 'Seguimos las normas y directrices del Consejo Federal de Medicina de Brasil (Conselho Federal de Medicina) y realizamos consultas en línea con historia clínica electrónica.', virtBotao: 'Agendar consulta por video',
  },
  fr: {
    tituloReserva: 'Contact | Transgender Center Brazil',
    descricaoReserva: 'Contactez le Transgender Center Brazil sur WhatsApp ou par e-mail.',
    h1: 'Contactez-nous', intro: 'Nous sommes là pour vous accompagner dans votre parcours. Contactez-nous pour prendre rendez-vous ou poser vos questions.',
    waTitulo: 'Contactez-Nous sur WhatsApp', waIntro: "Choisissez l'option qui vous convient le mieux et parlez directement à notre équipe",
    cards: [
      { cta: 'contato_duvidas', titulo: 'Questions', texto: 'Posez vos questions sur les interventions' },
      { cta: 'contato_agendar_consulta', titulo: 'Prendre rendez-vous', texto: 'Réservez votre consultation en présentiel' },
      { cta: 'contato_consulta_video', titulo: 'Consultation Vidéo', texto: 'Consultation en ligne pour les patientes et patients éloignés' },
      { cta: 'contato_contato_geral', titulo: 'Contact Général', texto: 'Parlez directement à notre équipe' },
    ],
    info: 'Informations de Contact', tel: 'Téléphone', email: 'E-mail', end: 'Adresse', hor: "Horaires d'Ouverture", mapa: 'Ouvrir dans la carte',
    virtTitulo: 'Règles pour la Consultation en Ligne', virtTexto: "Nous suivons les règles et recommandations du Conseil fédéral de médecine du Brésil (Conselho Federal de Medicina) et réalisons des consultations en ligne avec dossier médical électronique.", virtBotao: 'Prendre une consultation vidéo',
  },
  de: {
    tituloReserva: 'Kontakt | Transgender Center Brazil',
    descricaoReserva: 'Kontaktieren Sie das Transgender Center Brazil per WhatsApp oder E-Mail.',
    h1: 'Kontaktieren Sie uns', intro: 'Wir begleiten Sie auf Ihrem Weg. Kontaktieren Sie uns, um einen Termin zu vereinbaren oder Ihre Fragen zu stellen.',
    waTitulo: 'Kontakt per WhatsApp', waIntro: 'Wählen Sie die passende Option und sprechen Sie direkt mit unserem Team',
    cards: [
      { cta: 'contato_duvidas', titulo: 'Fragen', texto: 'Stellen Sie Ihre Fragen zu den Eingriffen' },
      { cta: 'contato_agendar_consulta', titulo: 'Termin vereinbaren', texto: 'Vereinbaren Sie Ihren Termin vor Ort' },
      { cta: 'contato_consulta_video', titulo: 'Videosprechstunde', texto: 'Online-Beratung für Patientinnen und Patienten aus der Ferne' },
      { cta: 'contato_contato_geral', titulo: 'Allgemeiner Kontakt', texto: 'Sprechen Sie direkt mit unserem Team' },
    ],
    info: 'Kontaktinformationen', tel: 'Telefon', email: 'E-Mail', end: 'Adresse', hor: 'Öffnungszeiten', mapa: 'In der Karte öffnen',
    virtTitulo: 'Hinweise zur Online-Sprechstunde', virtTexto: 'Wir folgen den Regeln und Leitlinien des brasilianischen Bundesärzterats (Conselho Federal de Medicina) und führen Online-Sprechstunden mit elektronischer Patientenakte durch.', virtBotao: 'Videosprechstunde buchen',
  },
};

export const textosInternacional: PorIdioma<{ tituloReserva: string; descricaoReserva: string; h1: string; intro: string }> = {
  'pt-BR': {
    tituloReserva: 'Pacientes Internacionais | Transgender Center Brazil',
    descricaoReserva: 'Apoio a pacientes de outros países: orientação de viagem, acomodação, consultas online antes da cirurgia e acompanhamento por telemedicina após o retorno.',
    h1: 'Pacientes Internacionais', intro: 'Oferecemos suporte completo para pacientes de todo o mundo. Da primeira consulta à recuperação, estamos com você em cada passo.',
  },
  it: {
    tituloReserva: 'Pazienti Internazionali | Transgender Center Brazil',
    descricaoReserva: "Supporto ai pazienti dall'estero.",
    h1: 'Pazienti Internazionali', intro: 'Offriamo supporto completo ai pazienti da tutto il mondo. Dalla prima visita al recupero, siamo con te in ogni fase.',
  },
  en: {
    tituloReserva: 'International Patients | Transgender Center Brazil',
    descricaoReserva: 'Support for patients from abroad.',
    h1: 'International Patients', intro: 'We offer full support to patients from all over the world. From the first consultation to recovery, we are with you at every step.',
  },
  es: {
    tituloReserva: 'Pacientes Internacionales | Transgender Center Brazil',
    descricaoReserva: 'Apoyo a pacientes de otros países.',
    h1: 'Pacientes Internacionales', intro: 'Ofrecemos apoyo completo a pacientes de todo el mundo. Desde la primera consulta hasta la recuperación, estamos contigo en cada paso.',
  },
  fr: {
    tituloReserva: 'Patients Internationaux | Transgender Center Brazil',
    descricaoReserva: "Accompagnement des patients venant de l'étranger.",
    h1: 'Patients Internationaux', intro: 'Nous accompagnons les patients du monde entier. De la première consultation à la convalescence, nous sommes à vos côtés à chaque étape.',
  },
  de: {
    tituloReserva: 'Internationale Patienten | Transgender Center Brazil',
    descricaoReserva: 'Unterstützung für Patientinnen und Patienten aus dem Ausland.',
    h1: 'Internationale Patienten', intro: 'Wir unterstützen Patientinnen und Patienten aus aller Welt. Von der ersten Beratung bis zur Genesung begleiten wir Sie bei jedem Schritt.',
  },
};

/** Lista de procedimentos: reserva de título e rótulo da trilha (breadcrumb). */
export const textosProcedimentos: PorIdioma<{ tituloReserva: string; descricaoReserva: string; inicio: string; lista: string }> = {
  'pt-BR': { tituloReserva: 'Procedimentos | Transgender Center Brazil', descricaoReserva: 'Procedimentos de afirmação de gênero.', inicio: 'Início', lista: 'Procedimentos' },
  it: { tituloReserva: 'Interventi | Transgender Center Brazil', descricaoReserva: 'Interventi di affermazione di genere.', inicio: 'Home', lista: 'Interventi' },
  en: { tituloReserva: 'Procedures | Transgender Center Brazil', descricaoReserva: 'Gender affirmation procedures.', inicio: 'Home', lista: 'Procedures' },
  es: { tituloReserva: 'Procedimientos | Transgender Center Brazil', descricaoReserva: 'Procedimientos de afirmación de género.', inicio: 'Inicio', lista: 'Procedimientos' },
  fr: { tituloReserva: 'Procédures | Transgender Center Brazil', descricaoReserva: "Procédures d'affirmation de genre.", inicio: 'Accueil', lista: 'Procédures' },
  de: { tituloReserva: 'Verfahren | Transgender Center Brazil', descricaoReserva: 'Geschlechtsangleichende Verfahren.', inicio: 'Startseite', lista: 'Verfahren' },
};

/** Profissionais indicados: área de reserva e botões do currículo. */
export const textosIndicacoes: PorIdioma<{ outros: string; ver: string; ocultar: string }> = {
  'pt-BR': { outros: 'Outros', ver: 'Ver currículo', ocultar: 'Ocultar currículo' },
  it: { outros: 'Altro', ver: 'Visualizza CV', ocultar: 'Nascondi CV' },
  en: { outros: 'Other', ver: 'View resume', ocultar: 'Hide resume' },
  es: { outros: 'Otros', ver: 'Ver currículum', ocultar: 'Ocultar currículum' },
  fr: { outros: 'Autres', ver: 'Voir le CV', ocultar: 'Masquer le CV' },
  de: { outros: 'Weitere', ver: 'Lebenslauf ansehen', ocultar: 'Lebenslauf ausblenden' },
};

export const textosPublicacoes: PorIdioma<{
  selo: string; navegacao: string; titulo: string; descricao: string; h1: string; intro: string;
  artigos: string; livros: string; imprensa: string; artigo: string; revisao: string; ler: string; arquivo: string; isbn: string;
}> = {
  'pt-BR': {
    selo: 'Publicações', navegacao: 'Seções da página',
    titulo: 'Publicações | Transgender Center Brazil',
    descricao: 'Artigos científicos, livros e matérias de imprensa com participação do Dr. José Carlos Martins Junior.',
    h1: 'Publicações',
    intro: 'Artigos científicos, livros e matérias de imprensa com participação do Dr. José Carlos Martins Junior e da equipe.',
    artigos: 'Artigos científicos', livros: 'Livros', imprensa: 'Na imprensa',
    artigo: 'Artigo', revisao: 'Revisão bibliográfica', ler: 'Ler o artigo', arquivo: 'Versão arquivada', isbn: 'ISBN em confirmação',
  },
  it: {
    selo: 'Pubblicazioni', navegacao: 'Sezioni della pagina',
    titulo: 'Pubblicazioni | Transgender Center Brazil',
    descricao: 'Articoli scientifici, libri e articoli di stampa con la partecipazione del Dr. José Carlos Martins Junior.',
    h1: 'Pubblicazioni',
    intro: 'Articoli scientifici, libri e articoli di stampa con la partecipazione del Dr. José Carlos Martins Junior e del team.',
    artigos: 'Articoli scientifici', livros: 'Libri', imprensa: 'Sulla stampa',
    artigo: 'Articolo', revisao: 'Revisione bibliografica', ler: "Leggi l'articolo", arquivo: 'Versione archiviata', isbn: 'ISBN in verifica',
  },
  en: {
    selo: 'Publications', navegacao: 'Page sections',
    titulo: 'Publications | Transgender Center Brazil',
    descricao: 'Scientific articles, books and press coverage with the participation of Dr. José Carlos Martins Junior.',
    h1: 'Publications',
    intro: 'Scientific articles, books and press coverage with the participation of Dr. José Carlos Martins Junior and the team.',
    artigos: 'Scientific articles', livros: 'Books', imprensa: 'In the press',
    artigo: 'Article', revisao: 'Literature review', ler: 'Read the article', arquivo: 'Archived version', isbn: 'ISBN being confirmed',
  },
  es: {
    selo: 'Publicaciones', navegacao: 'Secciones de la página',
    titulo: 'Publicaciones | Transgender Center Brazil',
    descricao: 'Artículos científicos, libros y notas de prensa con la participación del Dr. José Carlos Martins Junior.',
    h1: 'Publicaciones',
    intro: 'Artículos científicos, libros y notas de prensa con la participación del Dr. José Carlos Martins Junior y del equipo.',
    artigos: 'Artículos científicos', livros: 'Libros', imprensa: 'En la prensa',
    artigo: 'Artículo', revisao: 'Revisión bibliográfica', ler: 'Leer el artículo', arquivo: 'Versión archivada', isbn: 'ISBN en confirmación',
  },
  fr: {
    selo: 'Publications', navegacao: 'Sections de la page',
    titulo: 'Publications | Transgender Center Brazil',
    descricao: 'Articles scientifiques, livres et articles de presse avec la participation du Dr José Carlos Martins Junior.',
    h1: 'Publications',
    intro: "Articles scientifiques, livres et articles de presse avec la participation du Dr José Carlos Martins Junior et de l'équipe.",
    artigos: 'Articles scientifiques', livros: 'Livres', imprensa: 'Dans la presse',
    artigo: 'Article', revisao: 'Revue de la littérature', ler: "Lire l'article", arquivo: 'Version archivée', isbn: 'ISBN en cours de confirmation',
  },
  de: {
    selo: 'Publikationen', navegacao: 'Abschnitte der Seite',
    titulo: 'Publikationen | Transgender Center Brazil',
    descricao: 'Wissenschaftliche Artikel, Bücher und Presseberichte unter Mitwirkung von Dr. José Carlos Martins Junior.',
    h1: 'Publikationen',
    intro: 'Wissenschaftliche Artikel, Bücher und Presseberichte unter Mitwirkung von Dr. José Carlos Martins Junior und dem Team.',
    artigos: 'Wissenschaftliche Artikel', livros: 'Bücher', imprensa: 'In der Presse',
    artigo: 'Artikel', revisao: 'Literaturübersicht', ler: 'Artikel lesen', arquivo: 'Archivierte Version', isbn: 'ISBN wird bestätigt',
  },
};

/** 404: título, texto, atalhos e botão. */
export const textos404: PorIdioma<{ titulo: string; descricao: string; h1: string; texto: string; atalhos: string; inicio: string; procedimentos: string; contato: string; whatsapp: string }> = {
  'pt-BR': { titulo: 'Página não encontrada | Transgender Center Brazil', descricao: 'A página que você procurou não existe ou mudou de endereço.', h1: 'Página não encontrada', texto: 'A página que você procurou não existe ou mudou de endereço. Veja os caminhos abaixo ou fale com a nossa equipe.', atalhos: 'Atalhos', inicio: 'Página inicial', procedimentos: 'Procedimentos', contato: 'Contato', whatsapp: 'Falar pelo WhatsApp' },
  it: { titulo: 'Pagina non trovata | Transgender Center Brazil', descricao: "La pagina cercata non esiste o ha cambiato indirizzo.", h1: 'Pagina non trovata', texto: 'La pagina cercata non esiste o ha cambiato indirizzo. Guarda i percorsi qui sotto o scrivi al nostro team.', atalhos: 'Collegamenti', inicio: 'Home', procedimentos: 'Interventi', contato: 'Contatti', whatsapp: 'Scrivici su WhatsApp' },
  en: { titulo: 'Page not found | Transgender Center Brazil', descricao: 'The page you are looking for does not exist or has moved.', h1: 'Page not found', texto: 'The page you are looking for does not exist or has moved. See the links below or talk to our team.', atalhos: 'Shortcuts', inicio: 'Home', procedimentos: 'Procedures', contato: 'Contact', whatsapp: 'Chat on WhatsApp' },
  es: { titulo: 'Página no encontrada | Transgender Center Brazil', descricao: 'La página que buscas no existe o cambió de dirección.', h1: 'Página no encontrada', texto: 'La página que buscas no existe o cambió de dirección. Mira los enlaces de abajo o habla con nuestro equipo.', atalhos: 'Accesos', inicio: 'Inicio', procedimentos: 'Procedimientos', contato: 'Contacto', whatsapp: 'Hablar por WhatsApp' },
  fr: { titulo: 'Page introuvable | Transgender Center Brazil', descricao: "La page recherchée n'existe pas ou a changé d'adresse.", h1: 'Page introuvable', texto: "La page recherchée n'existe pas ou a changé d'adresse. Consultez les liens ci-dessous ou parlez à notre équipe.", atalhos: 'Raccourcis', inicio: 'Accueil', procedimentos: 'Procédures', contato: 'Contact', whatsapp: 'Écrire sur WhatsApp' },
  de: { titulo: 'Seite nicht gefunden | Transgender Center Brazil', descricao: 'Die gesuchte Seite existiert nicht oder ist umgezogen.', h1: 'Seite nicht gefunden', texto: 'Die gesuchte Seite existiert nicht oder ist umgezogen. Nutzen Sie die Links unten oder sprechen Sie mit unserem Team.', atalhos: 'Schnellzugriff', inicio: 'Startseite', procedimentos: 'Verfahren', contato: 'Kontakt', whatsapp: 'Per WhatsApp schreiben' },
};
