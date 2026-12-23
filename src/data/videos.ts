// Videos do Lovable (featured_videos e appointment_videos de _dados-tabelas.json),
// servidos pelo proprio site em public/videos/. Titulos sem superlativo.
import { EXIBIR_VIDEOS_GEMEAS } from '../config/videos';
import type { IdiomaSite } from '../i18n/idiomas';

/** Texto por idioma (I7): título, descrição e legenda saem no idioma da página. */
export type Traduzivel = Record<IdiomaSite, string>;

export type Mercado = 'home' | 'portugal' | 'italy' | 'france' | 'spain' | 'germany' | 'switzerland' | 'england';

interface VideoDestaqueFonte {
  id: string;
  titulo: Traduzivel;
  /** Título em português europeu, usado na landing de Portugal (V1.3). */
  tituloPtPT?: string;
  descricao: Traduzivel | null;
  ordem: number;
  arquivo: string;
  poster: string;
  posterLargura: number;
  posterAltura: number;
  gemeas: boolean;
  exibirEm: Record<Mercado, boolean>;
}

/** Vídeo já resolvido no idioma da página. */
export interface VideoDestaque extends Omit<VideoDestaqueFonte, 'titulo' | 'tituloPtPT' | 'descricao'> {
  titulo: string;
  descricao: string | null;
}

export interface VideoAtendimento {
  id: string;
  atendimentoId: string;
  titulo: Traduzivel;
  legenda: Traduzivel | null;
  ordem: number;
  arquivo: string;
  poster: string;
  posterLargura: number;
  posterAltura: number;
}

const videosDestaqueTodos: VideoDestaqueFonte[] = [
  {
    id: 'da09d8e3-f896-41a3-a978-6e4108744ff8',
    titulo: { 'pt-BR': 'Gêmeas trans', it: 'Gemelle trans', en: 'Trans twins', es: 'Gemelas trans', fr: 'Jumelles trans', de: 'Trans Zwillinge' },
    descricao: null,
    ordem: 0,
    arquivo: '/videos/gemeas-1.mp4',
    poster: '/videos/gemeas-1.jpg',
    posterLargura: 1280,
    posterAltura: 728,
    gemeas: true,
    exibirEm: { home: true, portugal: false, italy: false, france: false, spain: true, germany: false, switzerland: false, england: false },
  },
  {
    id: 'a590f8fa-4ebb-456f-91f3-5a37a21b3668',
    titulo: { 'pt-BR': 'Gêmeas fazem readequação de sexo', it: 'Gemelle si sottopongono alla riassegnazione sessuale', en: 'Twins undergo gender affirmation surgery', es: 'Gemelas se someten a la reasignación de sexo', fr: 'Des jumelles font une réassignation sexuelle', de: 'Zwillinge unterziehen sich einer Geschlechtsangleichung' },
    tituloPtPT: 'Gémeas fazem cirurgia de afirmação de género',
    descricao: null,
    ordem: 0,
    arquivo: '/videos/gemeas-2.mp4',
    poster: '/videos/gemeas-2.jpg',
    posterLargura: 1280,
    posterAltura: 728,
    gemeas: true,
    exibirEm: { home: true, portugal: true, italy: false, france: false, spain: false, germany: false, switzerland: false, england: false },
  },
  {
    id: '0499afb1-51dd-4961-bf6e-4b53e2b199e2',
    titulo: { 'pt-BR': 'Gêmeas no Brasil fazem cirurgia de afirmação de gênero', it: 'Gemelle in Brasile si sottopongono alla chirurgia di riassegnazione del genere', en: 'Twins in Brazil undergo gender affirmation surgery', es: 'Gemelas en Brasil se someten a cirugía de afirmación de género', fr: 'Des jumelles au Brésil font une chirurgie d’affirmation de genre', de: 'Zwillinge in Brasilien unterziehen sich einer geschlechtsangleichenden Operation' },
    descricao: null,
    ordem: 0,
    arquivo: '/videos/gemeas-3.mp4',
    poster: '/videos/gemeas-3-capa.jpg',
    posterLargura: 1280,
    posterAltura: 720,
    gemeas: true,
    exibirEm: { home: true, portugal: false, italy: true, france: true, spain: true, germany: true, switzerland: true, england: false },
  },
];

/** Videos em destaque ja filtrados pela constante EXIBIR_VIDEOS_GEMEAS. */
const videosDestaque: VideoDestaqueFonte[] = videosDestaqueTodos.filter((v) => EXIBIR_VIDEOS_GEMEAS || !v.gemeas);

/** Vídeos do mercado, com título e descrição no idioma da página. */
export const videosDestaqueEm = (mercado: Mercado, idioma: IdiomaSite): VideoDestaque[] =>
  videosDestaque
    .filter((v) => v.exibirEm[mercado])
    .map((v) => ({ ...v, titulo: mercado === 'portugal' && idioma === 'pt-BR' && v.tituloPtPT ? v.tituloPtPT : v.titulo[idioma], descricao: v.descricao ? v.descricao[idioma] : null }));

export const videosAtendimento: VideoAtendimento[] = [
  {
    id: '90e3743b-a497-49e7-a9ff-e382b5bd1bf3',
    atendimentoId: 'f4e19eeb-ad9f-46c5-8823-d06a157bd5ac',
    titulo: { 'pt-BR': 'Consultório em Milão na Itália', it: 'Studio a Milano, Italia', en: 'Office in Milan, Italy', es: 'Consultorio en Milán, Italia', fr: 'Cabinet à Milan, Italie', de: 'Praxis in Mailand, Italien' },
    legenda: { 'pt-BR': 'Nossas instalações em Milão, Itália', it: 'Le nostre strutture a Milano, Italia', en: 'Our facilities in Milan, Italy', es: 'Nuestras instalaciones en Milán, Italia', fr: 'Nos locaux à Milan, Italie', de: 'Unsere Räumlichkeiten in Mailand, Italien' },
    ordem: 0,
    arquivo: '/videos/atendimento-1.mp4',
    poster: '/videos/atendimento-1.jpg',
    posterLargura: 1280,
    posterAltura: 2276,
  },
];
