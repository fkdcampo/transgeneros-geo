// C5: dados das abas extras do blog, copiados das tabelas do Lovable (youtube_videos, social_posts, books).
import social1 from '../../assets/lovable/blog/1771599502285-fami7.png';
import social2 from '../../assets/lovable/blog/1771599704191-4ertc.png';
import social3 from '../../assets/lovable/blog/1771720515441-42bb7u.png';
import social4 from '../../assets/lovable/blog/1771720669854-eh26v.png';
import capaLivro from '../../assets/lovable/blog/1770417809789-7fbh28.jpeg';
import type { IdiomaSite } from '../../i18n/idiomas';

type Traduzivel = Record<IdiomaSite, string>;

// Ordem do Lovable (display_order empatado em 0, ordem de criação).
// I7: título por idioma; os vídeos são em português (ver rotulosExtras.videoEmPt).
export const videosYoutube: { id: string; titulo: Traduzivel }[] = [
  { id: 'FLlvBzh59n0', titulo: { 'pt-BR': 'Transição em idade Madura| Transgender Center Brazil', it: 'Transizione in età matura | Transgender Center Brazil', en: 'Transition at a mature age | Transgender Center Brazil', es: 'Transición en la edad madura | Transgender Center Brazil', fr: 'Transition à l’âge mûr | Transgender Center Brazil', de: 'Transition im reifen Alter | Transgender Center Brazil' } },
  { id: 'Sg7MLjKUoFA', titulo: { 'pt-BR': 'Transição na Adolescência| Transgender Center Brazil', it: "Transizione nell'adolescenza | Transgender Center Brazil", en: 'Transition in adolescence | Transgender Center Brazil', es: 'Transición en la adolescencia | Transgender Center Brazil', fr: 'Transition à l’adolescence | Transgender Center Brazil', de: 'Transition im Jugendalter | Transgender Center Brazil' } },
  { id: 'QIm3S0CxWQI', titulo: { 'pt-BR': 'Silicone Industrial - PERIGO-| Transgender Center Brazil', it: 'Silicone industriale, un pericolo | Transgender Center Brazil', en: 'Industrial silicone, a danger | Transgender Center Brazil', es: 'Silicona industrial, un peligro | Transgender Center Brazil', fr: 'Silicone industriel, un danger | Transgender Center Brazil', de: 'Industriesilikon, eine Gefahr | Transgender Center Brazil' } },
  { id: 'cifp7iw73kA', titulo: { 'pt-BR': 'Termos do Universo TRANS| Transgender Center Brazil', it: 'Termini del mondo trans | Transgender Center Brazil', en: 'Terms of the trans world | Transgender Center Brazil', es: 'Términos del mundo trans | Transgender Center Brazil', fr: 'Termes du monde trans | Transgender Center Brazil', de: 'Begriffe der trans Welt | Transgender Center Brazil' } },
  { id: 'O6lcRcblE_M', titulo: { 'pt-BR': 'Queda de Cabelo na Transição de Gênero', it: 'Caduta dei capelli nella transizione di genere', en: 'Hair loss in gender transition', es: 'Caída del cabello en la transición de género', fr: 'Chute de cheveux dans la transition de genre', de: 'Haarausfall bei der Geschlechtsangleichung' } },
  { id: '3LDhN7KoRNs', titulo: { 'pt-BR': 'Contorno Facial em Mulher Trans', it: 'Contorno del viso nella donna trans', en: 'Facial contouring in trans women', es: 'Contorno facial en mujeres trans', fr: 'Contour du visage chez la femme trans', de: 'Gesichtskonturierung bei trans Frauen' } },
  { id: 'VRtIdNwuipw', titulo: { 'pt-BR': 'Tamanho da testa na Feminização Facial', it: 'Dimensioni della fronte nella femminilizzazione facciale', en: 'Forehead size in facial feminization', es: 'Tamaño de la frente en la feminización facial', fr: 'Taille du front dans la féminisation faciale', de: 'Stirngröße bei der Gesichtsfeminisierung' } },
  { id: '0O0yuO1s3Co', titulo: { 'pt-BR': 'Feminização Facial', it: 'Femminilizzazione facciale', en: 'Facial feminization', es: 'Feminización facial', fr: 'Féminisation faciale', de: 'Gesichtsfeminisierung' } },
  { id: 'aZqEmcYVvUQ', titulo: { 'pt-BR': 'Saiba mais sobre Redesignação Sexual', it: 'Per saperne di più sulla riassegnazione sessuale', en: 'Learn more about sex reassignment', es: 'Más información sobre la reasignación sexual', fr: 'En savoir plus sur la réassignation sexuelle', de: 'Mehr über die Geschlechtsangleichung erfahren' } },
  { id: 'ukZZecWiGBo', titulo: { 'pt-BR': 'Feminização em mulher Cisgênero', it: 'Femminilizzazione nella donna cisgender', en: 'Feminization in cisgender women', es: 'Feminización en mujeres cisgénero', fr: 'Féminisation chez la femme cisgenre', de: 'Feminisierung bei cisgeschlechtlichen Frauen' } },
  { id: 'M4BFGLPC_uM', titulo: { 'pt-BR': 'Disforia de gênero', it: 'Disforia di genere', en: 'Gender dysphoria', es: 'Disforia de género', fr: 'Dysphorie de genre', de: 'Geschlechtsdysphorie' } },
];
export const canalYoutube = 'https://www.youtube.com/@transgendercenterbrazil';
export const perfilInstagram = 'https://www.instagram.com/transgendercenterbrazil/';

// Texto dos posts de Lisboa cortado (data de atendimento na Europa); alt neutro.
// I7: texto (e alt) por idioma; sem texto, o alt é rotulosExtras.postAlt.
export const postsSociais: { url: string; imagem: typeof social1; texto: Traduzivel | null }[] = [
  { url: 'https://www.instagram.com/drmartinsjr/reel/DU4RonpCL1v/', imagem: social1, texto: null },
  { url: 'https://www.instagram.com/drmartinsjr/reel/DU8gc0FEc1J/', imagem: social2, texto: null },
  { url: 'https://www.instagram.com/reel/DUyGZKUisPT/', imagem: social3, texto: { 'pt-BR': 'Transição em idade madura.', it: 'Transizione in età matura.', en: 'Transition at a mature age.', es: 'Transición en la edad madura.', fr: 'Transition à l’âge mûr.', de: 'Transition im reifen Alter.' } },
  { url: 'https://www.instagram.com/drmartinsjr/reel/DU4RonpCL1v/', imagem: social4, texto: null },
];

const tituloLivroPt = 'TRANSGÊNEROS Orientações médicas para uma transição segura';
// I7: título em português, com a tradução entre parênteses nos outros idiomas; resumo por idioma.
export const livro = {
  titulo: {
    'pt-BR': tituloLivroPt,
    it: `${tituloLivroPt} (Transgender: indicazioni mediche per una transizione sicura)`,
    en: `${tituloLivroPt} (Transgender People: Medical Guidance for a Safe Transition)`,
    es: `${tituloLivroPt} (Transgénero: orientaciones médicas para una transición segura)`,
    fr: `${tituloLivroPt} (Transgenres : conseils médicaux pour une transition sûre)`,
    de: `${tituloLivroPt} (Transgender: medizinische Hinweise für eine sichere Transition)`,
  } as Traduzivel,
  resumo: { 'pt-BR': 'Meu objetivo deste livro é disseminar informações seguras não só para a comunidade trans, mas para as pessoas cisgêneras que fazem parte de seu ciclo social.', it: 'Il mio obiettivo con questo libro è diffondere informazioni sicure non solo per la comunità trans, ma anche per le persone cisgender che fanno parte della sua cerchia sociale.', en: 'My goal with this book is to share reliable information not only with the trans community, but also with the cisgender people who are part of its social circle.', es: 'Mi objetivo con este libro es difundir información segura no solo para la comunidad trans, sino también para las personas cisgénero que forman parte de su círculo social.', fr: 'Mon objectif avec ce livre est de diffuser des informations fiables non seulement auprès de la communauté trans, mais aussi des personnes cisgenres qui font partie de son entourage.', de: 'Mein Ziel mit diesem Buch ist es, verlässliche Informationen nicht nur für die trans Community zu verbreiten, sondern auch für die cisgeschlechtlichen Menschen in ihrem sozialen Umfeld.' } as Traduzivel,
  capa: capaLivro,
  // C7a: PDF do livro, aberto em nova aba como no Lovable (botão btn-medical das Publicações).
  pdf: '/livro/transgeneros-orientacoes-medicas.pdf',
};

export const rotulosExtras = {
  'pt-BR': {
    videoEmPt: '(vídeo em português)',
    abas: { news: 'Notícias', media: 'Mídia', youtube: 'YouTube', socialMedia: 'Rede Social', book: 'Livro' },
    midiaSub: 'Matérias publicadas na imprensa.', verMais: 'Ver mais',
    ytTitulo: 'Canal no YouTube', ytSub: 'Vídeos educativos sobre procedimentos, orientações e conteúdos do canal.', ytBotao: 'Inscreva-se no Canal', assistir: 'Assistir',
    redesTitulo: 'Acompanhe nas Redes Sociais', redesSub: 'Conteúdos, dicas e informações sobre procedimentos e o dia a dia da clínica.', abrirIg: 'Abrir no Instagram', verMaisIg: 'Ver Mais no Instagram', postAlt: 'Post do Instagram',
    livroSelo: 'Livro', livroTitulo: 'Livro do Dr. Martins', livroBotao: 'Conheça o Livro',
  },
  it: {
    videoEmPt: '(video in portoghese)',
    abas: { news: 'Notizie', media: 'Media', youtube: 'YouTube', socialMedia: 'Social', book: 'Libro' },
    midiaSub: 'Articoli pubblicati sulla stampa.', verMais: 'Vedi di più',
    ytTitulo: 'Canale YouTube', ytSub: 'Video educativi su procedure, orientamenti e contenuti del canale.', ytBotao: 'Iscriviti al Canale', assistir: 'Guarda',
    redesTitulo: 'Seguici sui Social Media', redesSub: 'Contenuti, consigli e informazioni sulle procedure e la vita quotidiana della clinica.', abrirIg: 'Apri su Instagram', verMaisIg: 'Vedi di Più su Instagram', postAlt: 'Post di Instagram',
    livroSelo: 'Libro', livroTitulo: 'Il libro del Dr. Martins', livroBotao: 'Scopri il Libro',
  },
  en: {
    videoEmPt: '(video in Portuguese)',
    abas: { news: 'News', media: 'Media', youtube: 'YouTube', socialMedia: 'Social Media', book: 'Book' },
    midiaSub: 'Articles published in the press.', verMais: 'See more',
    ytTitulo: 'YouTube Channel', ytSub: 'Educational videos about procedures, guidance and channel content.', ytBotao: 'Subscribe to Channel', assistir: 'Watch',
    redesTitulo: 'Follow Us on Social Media', redesSub: 'Content, tips and information about procedures and daily life at the clinic.', abrirIg: 'Open on Instagram', verMaisIg: 'See More on Instagram', postAlt: 'Instagram post',
    livroSelo: 'Book', livroTitulo: "Dr. Martins's book", livroBotao: 'Learn About the Book',
  },
  es: {
    videoEmPt: '(video en portugués)',
    abas: { news: 'Noticias', media: 'Prensa', youtube: 'YouTube', socialMedia: 'Redes Sociales', book: 'Libro' },
    midiaSub: 'Artículos publicados en la prensa.', verMais: 'Ver más',
    ytTitulo: 'Canal de YouTube', ytSub: 'Videos educativos sobre procedimientos, orientaciones y contenidos del canal.', ytBotao: 'Suscríbete al Canal', assistir: 'Ver',
    redesTitulo: 'Síguenos en Redes Sociales', redesSub: 'Contenidos, consejos e información sobre procedimientos y el día a día de la clínica.', abrirIg: 'Abrir en Instagram', verMaisIg: 'Ver Más en Instagram', postAlt: 'Publicación de Instagram',
    livroSelo: 'Libro', livroTitulo: 'El libro del Dr. Martins', livroBotao: 'Conoce el Libro',
  },
  fr: {
    videoEmPt: '(vidéo en portugais)',
    abas: { news: 'Actualités', media: 'Médias', youtube: 'YouTube', socialMedia: 'Réseaux Sociaux', book: 'Livre' },
    midiaSub: 'Articles publiés dans la presse.', verMais: 'Voir plus',
    ytTitulo: 'Chaîne YouTube', ytSub: 'Vidéos éducatives sur les procédures, les conseils et les contenus de la chaîne.', ytBotao: "S'abonner à la Chaîne", assistir: 'Regarder',
    redesTitulo: 'Suivez-nous sur les Réseaux Sociaux', redesSub: 'Contenus, conseils et informations sur les procédures et le quotidien de la clinique.', abrirIg: 'Ouvrir sur Instagram', verMaisIg: 'Voir Plus sur Instagram', postAlt: 'Publication Instagram',
    livroSelo: 'Livre', livroTitulo: 'Le livre du Dr Martins', livroBotao: 'Découvrir le Livre',
  },
  de: {
    videoEmPt: '(Video auf Portugiesisch)',
    abas: { news: 'Nachrichten', media: 'Medien', youtube: 'YouTube', socialMedia: 'Soziale Medien', book: 'Buch' },
    midiaSub: 'In der Presse veröffentlichte Beiträge.', verMais: 'Mehr ansehen',
    ytTitulo: 'YouTube-Kanal', ytSub: 'Informative Videos zu Verfahren, Hinweisen und Inhalten des Kanals.', ytBotao: 'Kanal abonnieren', assistir: 'Ansehen',
    redesTitulo: 'Folgen Sie uns in den sozialen Medien', redesSub: 'Inhalte, Tipps und Informationen zu Verfahren und zum Alltag der Klinik.', abrirIg: 'Auf Instagram öffnen', verMaisIg: 'Mehr auf Instagram', postAlt: 'Instagram-Beitrag',
    livroSelo: 'Buch', livroTitulo: 'Das Buch von Dr. Martins', livroBotao: 'Das Buch entdecken',
  },
} as const;
