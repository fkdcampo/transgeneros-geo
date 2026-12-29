// T18: construtores de JSON-LD com IDs estáveis. Sem medicalSpecialty, sem PlasticSurgery, sem AggregateRating.
import { clinica as c, medico as m, perfis } from '../config/site';
import { idiomasAtivos } from '../i18n/equivalentes';

export const SITE = 'https://transgeneros.online';
export const abs = (rota: string) => (/^https?:/.test(rota) ? rota : SITE + (rota === '/' ? '' : rota));
export const ID_CLINICA = `${SITE}/#clinica`;
export const ID_SITE = `${SITE}/#site`;
export const ID_MEDICO = `${SITE}/dr-martins#medico`;
export const OG_PADRAO = '/og/padrao.jpg';
export const LOGO = '/logo.png';

type Obj = Record<string, unknown>;
const url = (id: string) => perfis.find((p) => p.id === id)!.url;

export function jsonldClinica(): Obj {
  return {
    '@type': ['Organization', 'MedicalClinic'],
    '@id': ID_CLINICA,
    name: c.nomeFantasia,
    legalName: c.razaoSocial,
    taxID: c.cnpj,
    identifier: { '@type': 'PropertyValue', propertyID: 'CNES', value: c.cnes },
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${c.endereco.logradouro}, ${c.endereco.complemento}`,
      addressLocality: c.endereco.cidade,
      addressRegion: c.endereco.uf,
      postalCode: c.endereco.cep,
      addressCountry: c.endereco.pais,
    },
    geo: { '@type': 'GeoCoordinates', latitude: c.geo.latitude, longitude: c.geo.longitude },
    telephone: c.telefoneE164,
    email: c.email,
    contactPoint: { '@type': 'ContactPoint', telephone: c.telefoneE164, email: c.email, availableLanguage: idiomasAtivos },
    url: SITE,
    logo: abs(LOGO),
    image: abs(OG_PADRAO),
    sameAs: [url('instagram-clinica'), url('facebook')],
  };
}

export function jsonldSite(): Obj {
  return { '@type': 'WebSite', '@id': ID_SITE, url: SITE, name: c.nomeFantasia, publisher: { '@id': ID_CLINICA }, inLanguage: idiomasAtivos };
}

// I7: cargo no idioma da página, sem especialidade.
const CARGO_MEDICO: Record<string, string> = { 'pt-BR': 'Médico', it: 'Medico', en: 'Physician', es: 'Médico', fr: 'Médecin', de: 'Arzt' };

export function jsonldMedico(knowsAbout: string[] = [], idioma: string = 'pt-BR'): Obj {
  return {
    '@type': 'Person',
    '@id': ID_MEDICO,
    name: m.nomeCanonico,
    alternateName: [m.nomeUso, m.nomeRegistro, ...m.nomesAlternativos],
    honorificPrefix: 'Dr.',
    jobTitle: CARGO_MEDICO[idioma] ?? CARGO_MEDICO['pt-BR'],
    identifier: m.crms.map((r) => ({ '@type': 'PropertyValue', propertyID: `CRM/${r.uf}`, value: r.numero })),
    alumniOf: { '@type': 'CollegeOrUniversity', name: m.graduacao.instituicao },
    worksFor: { '@id': ID_CLINICA },
    url: abs('/dr-martins'),
    image: abs(OG_PADRAO),
    sameAs: [url('instagram-medico'), url('orcid'), url('transhealthcare'), url('pubmed')],
    ...(knowsAbout.length ? { knowsAbout } : {}),
  };
}

export function jsonldPagina(tipo: string, rota: string, nome: string, idioma: string): Obj {
  return { '@type': tipo, '@id': `${abs(rota)}#pagina`, url: abs(rota), name: nome, inLanguage: idioma, isPartOf: { '@id': ID_SITE }, about: { '@id': tipo === 'ProfilePage' ? ID_MEDICO : ID_CLINICA }, ...(tipo === 'ProfilePage' ? { mainEntity: { '@id': ID_MEDICO } } : {}) };
}

export function jsonldProcedimento(p: { nome: string; descricao: string; rota: string; howPerformed?: string; preparation?: string; followup?: string }): Obj {
  return {
    '@type': 'MedicalProcedure',
    '@id': `${abs(p.rota)}#procedimento`,
    name: p.nome,
    description: p.descricao,
    url: abs(p.rota),
    procedureType: 'https://schema.org/SurgicalProcedure',
    ...(p.howPerformed ? { howPerformed: p.howPerformed } : {}),
    ...(p.preparation ? { preparation: p.preparation } : {}),
    ...(p.followup ? { followup: p.followup } : {}),
  };
}

export function jsonldFaq(rota: string, itens: { pergunta: string; resposta: string }[]): Obj {
  return {
    '@type': 'FAQPage',
    '@id': `${abs(rota)}#faq`,
    mainEntity: itens.map((i) => ({ '@type': 'Question', name: i.pergunta, acceptedAnswer: { '@type': 'Answer', text: i.resposta } })),
  };
}

export function jsonldBreadcrumb(rota: string, itens: { nome: string; href?: string }[]): Obj {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${abs(rota)}#trilha`,
    itemListElement: itens.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.nome, item: abs(i.href ?? rota) })),
  };
}

export function jsonldPost(p: { rota: string; titulo: string; descricao: string; data: Date; atualizadoEm?: Date; autor: string; imagem: string; idioma: string }): Obj {
  const autor = /martins/i.test(p.autor) ? { '@id': ID_MEDICO } : { '@type': 'Person', name: p.autor };
  return {
    '@type': 'BlogPosting',
    '@id': `${abs(p.rota)}#post`,
    headline: p.titulo,
    description: p.descricao,
    url: abs(p.rota),
    mainEntityOfPage: abs(p.rota),
    datePublished: p.data.toISOString().slice(0, 10),
    dateModified: (p.atualizadoEm ?? p.data).toISOString().slice(0, 10),
    author: autor,
    publisher: { '@id': ID_CLINICA },
    image: abs(p.imagem),
    inLanguage: p.idioma,
  };
}

export function jsonldPublicacoes(itens: Record<string, any>[], idioma: string): Obj[] {
  return itens.map((a) => {
    const autor = { '@id': ID_MEDICO };
    if (a.tipo === 'livro') {
      return { '@type': 'Book', name: a.titulo, author: autor, inLanguage: idioma, ...(a.ano ? { datePublished: String(a.ano) } : {}), ...(a.isbn ? { isbn: a.isbn } : {}) };
    }
    return {
      '@type': 'ScholarlyArticle',
      headline: a.titulo,
      name: a.titulo,
      author: autor,
      ...(a.autores ? { creditText: a.autores } : {}),
      ...(a.data ? { datePublished: a.data } : a.ano ? { datePublished: String(a.ano) } : {}),
      ...(a.revista ? { isPartOf: { '@type': 'Periodical', name: a.revista } } : {}),
      ...(a.doi ? { identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: a.doi }, sameAs: `https://doi.org/${a.doi}` } : {}),
      ...(a.link ? { url: a.link } : {}),
    };
  });
}

/** Junta tudo num @graph; clínica e site entram sempre. */
export function grafo(extras: Obj[] = []): Obj {
  return { '@context': 'https://schema.org', '@graph': [jsonldClinica(), jsonldSite(), ...extras] };
}
