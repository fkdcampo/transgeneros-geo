// Constantes da clinica e do medico (decisoes 7 e 8). Fonte unica para rodape, NAP e JSON-LD.

export const clinica = {
  nomeFantasia: 'Transgender Center Brazil',
  razaoSocial: 'Clinica da Plastica Transgender Center Brazil LTDA',
  cnpj: '06.928.786/0001-98',
  cnes: '3332845',
  endereco: {
    logradouro: 'R. Armando Odebrecht, 70',
    complemento: 'Salas 807-808',
    bairro: 'Garcia',
    cidade: 'Blumenau',
    uf: 'SC',
    cep: '89020-403',
    pais: 'BR',
    linha: 'R. Armando Odebrecht, 70, Salas 807-808, Garcia, Blumenau/SC, 89020-403',
  },
  geo: { latitude: -26.9279, longitude: -49.056 },
  email: 'clinicadr.martins@hotmail.com',
  telefone: '+55 47 99753-9629',
  telefoneE164: '+5547997539629',
  whatsapp: '5547997539629',
} as const;

export const medico = {
  nomeCanonico: 'José Carlos Martins Júnior',
  nomeUso: 'Dr. Martins',
  nomeRegistro: 'JOSE CARLOS MARTINS JUNIOR',
  nomesAlternativos: ['José Carlos Martins Junior', 'José Carlos Martins Jr.', 'José Martins Júnior', 'J.C. Martins'],
  crms: [
    { uf: 'SC', numero: '18281', texto: 'CRM/SC 18281' },
    { uf: 'SP', numero: '161421', texto: 'CRM/SP 161421' },
  ],
  graduacao: { curso: 'Medicina', instituicao: 'Universidade Regional de Blumenau (FURB)', ano: 2012 },
} as const;

export const diretoraTecnica = {
  nome: 'Dra. Karina Mandelli',
  crm: '18539',
  rqe: '10380',
  texto: 'Dra. Karina Mandelli, CRM 18539, RQE 10380',
} as const;

// Copiado do Markdown de /contato (backup da T2)
export const horarioTexto = 'Segunda a Sexta: 8h às 18h';

export const perfis = [
  { id: 'instagram-medico', rotulo: 'Instagram @drmartinsjr', url: 'https://www.instagram.com/drmartinsjr/' },
  { id: 'instagram-clinica', rotulo: 'Instagram @transgendercenterbrazil', url: 'https://www.instagram.com/transgendercenterbrazil/' },
  { id: 'facebook', rotulo: 'Facebook', url: 'https://www.facebook.com/TransgenderCenterBrazil' },
  { id: 'orcid', rotulo: 'ORCID', url: 'https://orcid.org/0009-0004-6509-2011' },
  { id: 'transhealthcare', rotulo: 'TransHealthCare', url: 'https://transhealthcare.org/jose-carlos-martins/' },
  { id: 'pubmed', rotulo: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/42524918/' },
] as const;

export const verificacaoGoogle = '';

export const site = { clinica, medico, diretoraTecnica, horarioTexto, perfis, verificacaoGoogle } as const;
export default site;
