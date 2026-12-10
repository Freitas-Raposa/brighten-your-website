/**
 * Acompanhamento do Seguro-Defeso: entrevistas, normas, Piracema e defeso do camarão.
 * Arquivo sem código de servidor (pode ir para o navegador).
 * Regra do site: nunca inventar datas — as referências fixas abaixo foram conferidas
 * na planilha oficial do MPA e no site do MPA em 09/12/2026.
 */

export const ACOMPANHAMENTO_REFRESH_MS = 5 * 60 * 1000;
export const REFERENCIAS_CONFERIDAS_EM = "09/12/2026";
export const PLANILHA_DEFESOS_PDF = "https://www.gov.br/mpa/pt-br/assuntos/pesca-artesanal/periodo-de-defeso-1/periodos_de_defesos_versao01.pdf/@@display-file/file";

/** Os 217 municípios do Maranhão (IBGE). */
export const MUNICIPIOS_MA: string[] = [
  "Açailândia",
  "Afonso Cunha",
  "Água Doce do Maranhão",
  "Alcântara",
  "Aldeias Altas",
  "Altamira do Maranhão",
  "Alto Alegre do Maranhão",
  "Alto Alegre do Pindaré",
  "Alto Parnaíba",
  "Amapá do Maranhão",
  "Amarante do Maranhão",
  "Anajatuba",
  "Anapurus",
  "Apicum-Açu",
  "Araguanã",
  "Araioses",
  "Arame",
  "Arari",
  "Axixá",
  "Bacabal",
  "Bacabeira",
  "Bacuri",
  "Bacurituba",
  "Balsas",
  "Barão de Grajaú",
  "Barra do Corda",
  "Barreirinhas",
  "Belágua",
  "Bela Vista do Maranhão",
  "Benedito Leite",
  "Bequimão",
  "Bernardo do Mearim",
  "Boa Vista do Gurupi",
  "Bom Jardim",
  "Bom Jesus das Selvas",
  "Bom Lugar",
  "Brejo",
  "Brejo de Areia",
  "Buriti",
  "Buriti Bravo",
  "Buriticupu",
  "Buritirana",
  "Cachoeira Grande",
  "Cajapió",
  "Cajari",
  "Campestre do Maranhão",
  "Cândido Mendes",
  "Cantanhede",
  "Capinzal do Norte",
  "Carolina",
  "Carutapera",
  "Caxias",
  "Cedral",
  "Central do Maranhão",
  "Centro do Guilherme",
  "Centro Novo do Maranhão",
  "Chapadinha",
  "Cidelândia",
  "Codó",
  "Coelho Neto",
  "Colinas",
  "Conceição do Lago-Açu",
  "Coroatá",
  "Cururupu",
  "Davinópolis",
  "Dom Pedro",
  "Duque Bacelar",
  "Esperantinópolis",
  "Estreito",
  "Feira Nova do Maranhão",
  "Fernando Falcão",
  "Formosa da Serra Negra",
  "Fortaleza dos Nogueiras",
  "Fortuna",
  "Godofredo Viana",
  "Gonçalves Dias",
  "Governador Archer",
  "Governador Edison Lobão",
  "Governador Eugênio Barros",
  "Governador Luiz Rocha",
  "Governador Newton Bello",
  "Governador Nunes Freire",
  "Graça Aranha",
  "Grajaú",
  "Guimarães",
  "Humberto de Campos",
  "Icatu",
  "Igarapé do Meio",
  "Igarapé Grande",
  "Imperatriz",
  "Itaipava do Grajaú",
  "Itapecuru Mirim",
  "Itinga do Maranhão",
  "Jatobá",
  "Jenipapo dos Vieiras",
  "João Lisboa",
  "Joselândia",
  "Junco do Maranhão",
  "Lago da Pedra",
  "Lago do Junco",
  "Lago Verde",
  "Lagoa do Mato",
  "Lago dos Rodrigues",
  "Lagoa Grande do Maranhão",
  "Lajeado Novo",
  "Lima Campos",
  "Loreto",
  "Luís Domingues",
  "Magalhães de Almeida",
  "Maracaçumé",
  "Marajá do Sena",
  "Maranhãozinho",
  "Mata Roma",
  "Matinha",
  "Matões",
  "Matões do Norte",
  "Milagres do Maranhão",
  "Mirador",
  "Miranda do Norte",
  "Mirinzal",
  "Monção",
  "Montes Altos",
  "Morros",
  "Nina Rodrigues",
  "Nova Colinas",
  "Nova Iorque",
  "Nova Olinda do Maranhão",
  "Olho d'Água das Cunhãs",
  "Olinda Nova do Maranhão",
  "Paço do Lumiar",
  "Palmeirândia",
  "Paraibano",
  "Parnarama",
  "Passagem Franca",
  "Pastos Bons",
  "Paulino Neves",
  "Paulo Ramos",
  "Pedreiras",
  "Pedro do Rosário",
  "Penalva",
  "Peri Mirim",
  "Peritoró",
  "Pindaré-Mirim",
  "Pinheiro",
  "Pio XII",
  "Pirapemas",
  "Poção de Pedras",
  "Porto Franco",
  "Porto Rico do Maranhão",
  "Presidente Dutra",
  "Presidente Juscelino",
  "Presidente Médici",
  "Presidente Sarney",
  "Presidente Vargas",
  "Primeira Cruz",
  "Raposa",
  "Riachão",
  "Ribamar Fiquene",
  "Rosário",
  "Sambaíba",
  "Santa Filomena do Maranhão",
  "Santa Helena",
  "Santa Inês",
  "Santa Luzia",
  "Santa Luzia do Paruá",
  "Santa Quitéria do Maranhão",
  "Santa Rita",
  "Santana do Maranhão",
  "Santo Amaro do Maranhão",
  "Santo Antônio dos Lopes",
  "São Benedito do Rio Preto",
  "São Bento",
  "São Bernardo",
  "São Domingos do Azeitão",
  "São Domingos do Maranhão",
  "São Félix de Balsas",
  "São Francisco do Brejão",
  "São Francisco do Maranhão",
  "São João Batista",
  "São João do Carú",
  "São João do Paraíso",
  "São João do Soter",
  "São João dos Patos",
  "São José de Ribamar",
  "São José dos Basílios",
  "São Luís",
  "São Luís Gonzaga do Maranhão",
  "São Mateus do Maranhão",
  "São Pedro da Água Branca",
  "São Pedro dos Crentes",
  "São Raimundo das Mangabeiras",
  "São Raimundo do Doca Bezerra",
  "São Roberto",
  "São Vicente Ferrer",
  "Satubinha",
  "Senador Alexandre Costa",
  "Senador La Rocque",
  "Serrano do Maranhão",
  "Sítio Novo",
  "Sucupira do Norte",
  "Sucupira do Riachão",
  "Tasso Fragoso",
  "Timbiras",
  "Timon",
  "Trizidela do Vale",
  "Tufilândia",
  "Tuntum",
  "Turiaçu",
  "Turilândia",
  "Tutóia",
  "Urbano Santos",
  "Vargem Grande",
  "Viana",
  "Vila Nova dos Martírios",
  "Vitória do Mearim",
  "Vitorino Freire",
  "Zé Doca",
];

export function normalizeCity(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const BY_KEY = new Map(MUNICIPIOS_MA.map((name) => [normalizeCity(name), name]));

/** Devolve o nome oficial do município do MA, ou null se não for um município do MA. */
export function findMunicipioMA(term: string): string | null {
  const key = normalizeCity(term.replace(/\s*[-/(]?\s*ma\)?\s*$/i, ""));
  return BY_KEY.get(key) ?? null;
}

/** O texto cita o município? (sem acento, palavra inteira) */
export function mentionsCity(text: string, city: string): boolean {
  const t = ` ${normalizeCity(text)} `;
  return t.includes(` ${normalizeCity(city)} `);
}

export type TopicId = "entrevistas" | "normas" | "piracema" | "camarao";

export interface TopicInfo {
  id: TopicId;
  label: string;
  descricao: string;
}

export const TOPICS: TopicInfo[] = [
  { id: "entrevistas", label: "Entrevistas do Defeso", descricao: "Convocações, mutirões e prazos da etapa presencial (MTE e Fundacentro)." },
  { id: "normas", label: "Normas: MTE, Codefat, Fundacentro", descricao: "Leis, resoluções do Codefat, portarias e instruções normativas sobre o Seguro-Defeso." },
  { id: "piracema", label: "Piracema", descricao: "Defeso dos peixes de água doce nos rios do Maranhão e do Brasil." },
  { id: "camarao", label: "Defeso do camarão", descricao: "Camarão rosa, branco e sete-barbas — Portaria Interministerial nº 75/2017." },
];

export interface ReferenciaOficial {
  titulo: string;
  periodo: string;
  ato: string;
  area: string;
  url: string;
}

/** Datas fixas, tiradas da planilha oficial de defesos vigentes do MPA. */
export const REFERENCIAS: Partial<Record<TopicId, ReferenciaOficial[]>> = {
  camarao: [
    {
      titulo: "Camarão rosa, branco e sete-barbas",
      periodo: "1º de janeiro a 31 de maio",
      ato: "Portaria Interministerial MDIC/MMA nº 75, de 20/12/2017",
      area: "Maranhão — pesca desembarcada artesanal",
      url: "https://www.gov.br/mpa/pt-br/assuntos/cadastro-registro-e-monitoramento/monitoramento-da-aquicultura-e-da-pesca-1/declaracao-de-estoque/marinho/camarao/portaria-mdic-mma-ndeg-75-de-20-de-dezembro-de-2017-amapa-para-e-piaui",
    },
    {
      titulo: "Camarões no Amapá, Pará e Piauí",
      periodo: "15 de dezembro a 15 de fevereiro",
      ato: "Portaria Interministerial MDIC/MMA nº 15/2018 (altera a nº 75/2017)",
      area: "Amapá, Pará e Piauí (não vale para o Maranhão)",
      url: PLANILHA_DEFESOS_PDF,
    },
  ],
  piracema: [
    {
      titulo: "Rios do Maranhão — todas as espécies",
      periodo: "1º de dezembro a 30 de março",
      ato: "Portaria IBAMA nº 85, de 31/12/2003",
      area: "Bacias dos rios Pindaré, Maracaçumé, Mearim, Itapecuru, Corda, Munim, Turiaçu, Flores, Balsas e Grajaú, igarapés, lagos, barragens e açudes públicos",
      url: PLANILHA_DEFESOS_PDF,
    },
    {
      titulo: "Bacia do rio Parnaíba — todas as espécies",
      periodo: "15 de novembro a 16 de março",
      ato: "Instrução Normativa MMA nº 40, de 18/10/2005",
      area: "Maranhão, Piauí e Ceará",
      url: PLANILHA_DEFESOS_PDF,
    },
    {
      titulo: "Bacia dos rios Tocantins e Gurupi — todas as espécies",
      periodo: "1º de novembro a 28 de fevereiro",
      ato: "Instrução Normativa Interministerial MPA/MMA nº 13, de 25/10/2011",
      area: "GO, MT, TO, PA e MA",
      url: PLANILHA_DEFESOS_PDF,
    },
  ],
};

export interface LinkOficial {
  label: string;
  url: string;
}

export const LINKS_OFICIAIS: Record<TopicId, LinkOficial[]> = {
  entrevistas: [
    { label: "Ver meu pedido no Emprega Brasil", url: "https://empregabrasil.mte.gov.br/" },
    { label: "Notícias do MTE", url: "https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo" },
  ],
  normas: [
    { label: "Lei 15.399/2026 (regras do Seguro-Defeso)", url: "https://planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/L15399.htm" },
    { label: "Novo prazo do Codefat (MTE, out/2026)", url: "https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/2026/outubro/pescadores-tem-prazo-ampliado-para-solicitar-o-seguro-defeso" },
    { label: "Buscar no Diário Oficial", url: "https://www.in.gov.br/consulta/-/buscar/dou?q=%22seguro-defeso%22" },
  ],
  piracema: [{ label: "Planilha oficial de defesos (MPA)", url: PLANILHA_DEFESOS_PDF }],
  camarao: [{ label: "Planilha oficial de defesos (MPA)", url: PLANILHA_DEFESOS_PDF }],
};

/** Buscas no Google Notícias de cada assunto ("when:" = só matérias recentes). */
export const TOPIC_QUERIES: Record<TopicId, string[]> = {
  entrevistas: [
    'entrevista "seguro-defeso" pescadores when:90d',
    'Fundacentro "pesca artesanal" edital OR municípios OR agentes when:120d',
    '"agentes territoriais" "pesca artesanal" when:120d',
    'entrevista "seguro-defeso" municípios when:120d',
    'Fundacentro "seguro-defeso" site:gov.br when:180d',
    '"pescador artesanal" entrevista site:in.gov.br when:180d',
    '"coleta complementar" pescador when:180d',
    'Fundacentro pescadores entrevista when:180d',
    'entrevista "seguro-defeso" Maranhão when:180d',
    'entrevista "seguro-defeso" site:gov.br when:180d',
  ],
  normas: [
    'Codefat "seguro-defeso" when:365d',
    '"seguro-defeso" resolução OR portaria OR "instrução normativa" OR lei when:180d',
    'Fundacentro "seguro-defeso" when:365d',
    '"seguro-defeso" site:gov.br when:180d',
  ],
  piracema: [
    'piracema portaria when:180d',
    'piracema Maranhão when:365d',
    'defeso pesca rios Maranhão when:365d',
    'piracema site:gov.br when:180d',
  ],
  camarao: [
    'defeso camarão Maranhão when:365d',
    '"defeso do camarão" when:180d',
    'camarão defeso "portaria" when:365d',
  ],
};

export const TOPIC_MAX_AGE_DAYS: Record<TopicId, number> = {
  entrevistas: 180,
  normas: 365,
  piracema: 365,
  camarao: 365,
};

/** O título trata mesmo do assunto? Evita notícia fora do tema. */
export function matchesTopic(topic: TopicId, text: string): boolean {
  const t = normalizeCity(text);
  const has = (re: RegExp) => re.test(t);
  switch (topic) {
    case "entrevistas":
      if (has(/\bfundacentro\b/) && has(/\b(pesca artesanal|pescador|pescadores|pescadoras?|seguro defeso)\b/)) return true;
      if (has(/\bagentes? territoria(l|is)\b/) && has(/\b(pesca artesanal|pescador|pescadores)\b/)) return true;
      return has(/\b(entrevistas?|convoca|convocados?|convocacao|mutirao|coleta complementar|fase presencial|etapa presencial|recadastramento)\b/) &&
        has(/\b(defeso|pescador|pescadores|pescadoras?|pesca)\b/);
    case "normas":
      return has(/\b(seguro defeso|defeso|pescador|pescadores|pescadoras?)\b/) &&
        has(/\b(codefat|resolucao|portaria|instrucao normativa|lei|mte|ministerio|fundacentro|regras?|prazos?|decreto|medida provisoria)\b/);
    case "piracema":
      return has(/\bpiracema\b/) || (has(/\bdefeso\b/) && has(/\b(rios?|bacias?|agua doce|peixes?)\b/));
    case "camarao":
      return has(/\bcamar(ao|oes)\b/) && has(/\b(defeso|portaria|pesca|proibid[ao]|captura)\b/);
  }
}

/** Buscas para saber de entrevistas numa cidade do Maranhão. */
export function cityQueries(city: string): string[] {
  return [
    `"${city}" entrevista OR convocação OR mutirão OR "coleta complementar" defeso OR pescadores when:365d`,
    `"${city}" "seguro-defeso" when:365d`,
  ];
}

// ---------------------------------------------------------------------------
// Publicações oficiais com lista de municípios do Maranhão.
// Só entra aqui o que foi conferido no site do próprio órgão. Notícia nova
// aparece sozinha na aba "Entrevistas do Defeso"; depois de conferida, ela é
// acrescentada nesta lista para a busca por cidade avisar.
// ---------------------------------------------------------------------------

export interface PublicacaoOficial {
  orgao: string;
  ato: string;
  publicadoEm: string;
  /** Ano/período a que a publicação se refere, em letra grande na tela. */
  referencia: string;
  /** Aviso curto em destaque (ex.: "NÃO é a lista de entrevistas de 2027"). */
  naoE: string;
  tipo: string;
  aviso: string;
  url: string;
  municipios: string[];
}

export const PUBLICACOES_OFICIAIS: PublicacaoOficial[] = [
  {
    orgao: "Fundacentro",
    ato: "Edital nº 8/2026 — Processo Seletivo Simplificado (Trabalho Saudável e Seguro na Pesca Artesanal)",
    publicadoEm: "06/10/2026",
    referencia: "Seleção de 2026 — inscrições de 09/10 a 18/10/2026; atividades a partir de 01/12/2026",
    naoE: "NÃO é a lista das cidades com entrevista do Seguro-Defeso de 2027",
    tipo: "Seleção de Agentes Territoriais Locais (cadastro de reserva)",
    aviso:
      "Esta lista é dos municípios onde a Fundacentro seleciona agentes para cadastramento/recadastramento de pescadores. Não é a convocação oficial dos pescadores para entrevista.",
    url: "https://www.gov.br/fundacentro/pt-br/acesso-a-informacao/acoes-e-programas/bolsas/2026/processo-seletivo-simplificado-8-2026",
    municipios: [
      "Alto Alegre do Maranhão", "Arari", "Axixá", "Bacabeira", "Barreirinhas", "Belágua", "Bequimão", "Buriticupu",
      "Chapadinha", "Conceição do Lago-Açu", "Humberto de Campos", "Icatu", "Itapecuru Mirim", "Monção",
      "Nova Olinda do Maranhão", "Paço do Lumiar", "Penalva", "Presidente Sarney", "Santa Rita", "São Bento",
      "São José de Ribamar", "São Luís", "Turiaçu", "Vitória do Mearim",
    ],
  },
];

export function publicacoesDaCidade(city: string): PublicacaoOficial[] {
  return PUBLICACOES_OFICIAIS.filter((pub) => pub.municipios.includes(city));
}

// Nomes de município que também são palavras comuns: não viram etiqueta sozinhos.
const NOMES_COMUNS = new Set(
  ["Brejo", "Buriti", "Colinas", "Fortuna", "Jatobá", "Morros", "Arame", "Carolina", "Estreito", "Pinheiro",
   "Rosário", "Loreto", "Mirador", "Matões", "Lago Verde", "Bom Lugar"].map(normalizeCity),
);

/** Cidades do Maranhão citadas no texto (só quando o texto fala do Maranhão ou cita 2+ cidades). */
export function cidadesCitadasMA(text: string): string[] {
  const t = ` ${normalizeCity(text)} `;
  const found = MUNICIPIOS_MA.filter((name) => t.includes(` ${normalizeCity(name)} `));
  // "São Luís Gonzaga do Maranhão" contém "São Luís": fica só o nome mais longo.
  const unique = found.filter(
    (name) => !found.some((other) => other !== name && ` ${normalizeCity(other)} `.includes(` ${normalizeCity(name)} `)),
  );
  const falaDoMA = /\b(maranhao|maranhense|maranhenses)\b/.test(t) || /\bma\b/.test(t);
  if (falaDoMA || unique.length >= 2) return unique;
  return unique.filter((name) => !NOMES_COMUNS.has(normalizeCity(name)));
}

// ---------------------------------------------------------------------------
// Ciclos de entrevista do Seguro-Defeso (etapa presencial do MTE).
// Só entra com publicação oficial. municipiosMA = null quando o órgão não
// divulgou a lista do Maranhão.
// ---------------------------------------------------------------------------

export interface CicloEntrevista {
  ciclo: string;
  inicio: string;
  fim: string;
  resumo: string;
  municipiosMA: string[] | null;
  /** De qual documento oficial vem a lista de municípios do MA. */
  municipiosFonte?: string;
  municipiosFonteUrl?: string;
  fonte: string;
}

/** Ciclo que o pescador está esperando agora. */
export const CICLO_ATUAL = "2026/2027";

export const CICLOS_ENTREVISTA: CicloEntrevista[] = [
  {
    ciclo: "2025/2026",
    inicio: "01/12/2025 (no Maranhão)",
    fim: "30/06/2026",
    resumo:
      "132 municípios no Pará, Amazonas, Bahia, Maranhão e Piauí. No Maranhão, o MTE informou 26 municípios atendidos e 128 agentes.",
    municipiosMA: [
      "Anajatuba", "Araioses", "Bacabal", "Bom Jardim", "Icatu", "Magalhães de Almeida", "Matinha", "Paço do Lumiar",
      "Pedro do Rosário", "Pindaré-Mirim", "Pinheiro", "Pio XII", "Raposa", "Rosário", "Santa Helena",
      "Santa Luzia do Paruá", "Santa Quitéria do Maranhão", "Santa Inês", "São Bernardo", "São José de Ribamar",
      "São João Batista", "São Luís", "Tutóia", "Urbano Santos", "Viana", "Zé Doca",
    ],
    municipiosFonte:
      "Os 26 municípios do Maranhão do programa da Fundacentro neste ciclo (Informação nº 37/2025, dez/2025) — mesmo número de municípios atendidos no MA informado pelo MTE.",
    municipiosFonteUrl:
      "https://www.gov.br/fundacentro/pt-br/comunicacao/noticias/noticias/2025/dezembro/programa-trabalho-saudavel-e-seguro-na-pesca-artesanal-abre-inscricoes-para-cadastro-de-reserva",
    fonte:
      "https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/2026/junho/seguro-defeso-prazo-para-participacao-nas-entrevistas-termina-em-30-de-junho",
  },
];

export function cicloAtualPublicado(): CicloEntrevista | null {
  return CICLOS_ENTREVISTA.find((c) => c.ciclo === CICLO_ATUAL) ?? null;
}

/** Ciclos em que a cidade aparece na lista oficial de municípios do MA. */
export function ciclosDaCidade(city: string): CicloEntrevista[] {
  return CICLOS_ENTREVISTA.filter((c) => c.municipiosMA?.includes(city));
}

// ---------------------------------------------------------------------------
// Endereços das páginas por cidade (para o Google): /entrevista-seguro-defeso/raposa
// ---------------------------------------------------------------------------

export function citySlug(city: string): string {
  return normalizeCity(city).replace(/ /g, "-");
}

const BY_SLUG = new Map(MUNICIPIOS_MA.map((name) => [citySlug(name), name]));

export function findMunicipioBySlug(slug: string): string | null {
  return BY_SLUG.get(slug.toLowerCase()) ?? null;
}
