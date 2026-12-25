/**
 * Temas extras do Radar da Pesca (19/12/2026):
 *  1) Seca no Norte e Nordeste (PA, AM, AP, MA, PI, CE) que afeta peixe, rio,
 *     navegação de comunidade ribeirinha ou pescador.
 *  2) Manifestação, reclamação e cobrança de pescadores em qualquer estado
 *     (Seguro-Defeso, RGP, entrevista, benefício, venda do pescado, direitos).
 *
 * Nessas matérias o Radar NÃO copia o texto do veículo: monta título e resumo
 * próprios a partir de regras (sem IA) e mantém o link da fonte original.
 */

export type TemaExtra = "seca" | "reivindicacao";

export interface TextoProprio {
  tema: TemaExtra;
  title: string;
  summary: string;
}

function norm(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Palavra ou expressão inteira, sem acento. */
function tem(text: string, terms: string[]): boolean {
  return terms.some((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
    return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`).test(text);
  });
}

interface Estado {
  em: string; // "no Pará"
  de: string; // "do Pará"
  norteNordeste: boolean;
  termos: string[]; // sem acento
  /** Nome com acento, procurado no texto original (para "Pará" não casar com a palavra "para"). */
  nomeExato?: RegExp;
}

// Ordem importa: nomes compostos antes dos simples.
const ESTADOS: Estado[] = [
  { em: "no Pará", de: "do Pará", norteNordeste: true, nomeExato: /(^|[^\p{L}])Par[áÁ]($|[^\p{L}])/u,
    termos: ["belem", "santarem", "maraba", "altamira", "obidos", "oriximina", "breves", "marajo", "tapajos", "xingu", "abaetetuba", "braganca", "monte alegre", "itaituba", "paraense", "paraenses"] },
  { em: "no Amazonas", de: "do Amazonas", norteNordeste: true,
    termos: ["amazonas", "manaus", "tefe", "parintins", "itacoatiara", "coari", "manacapuru", "solimoes", "rio negro", "amazonense", "amazonenses"] },
  { em: "no Amapá", de: "do Amapá", norteNordeste: true, termos: ["amapa", "macapa", "oiapoque", "amapaense"] },
  { em: "no Maranhão", de: "do Maranhão", norteNordeste: true,
    termos: ["maranhao", "maranhense", "maranhenses", "sao luis", "raposa", "alcantara", "tutoia", "barreirinhas", "baixada maranhense", "imperatriz", "rio mearim", "rio itapecuru"] },
  { em: "no Piauí", de: "do Piauí", norteNordeste: true, termos: ["piaui", "teresina", "parnaiba", "piauiense", "piauienses"] },
  { em: "no Ceará", de: "do Ceará", norteNordeste: true, termos: ["ceara", "fortaleza", "jaguaribe", "cearense", "cearenses"] },
  { em: "no Rio Grande do Norte", de: "do Rio Grande do Norte", norteNordeste: false, termos: ["rio grande do norte", "natal", "potiguar"] },
  { em: "no Rio Grande do Sul", de: "do Rio Grande do Sul", norteNordeste: false, termos: ["rio grande do sul", "porto alegre", "gaucho", "gauchos"] },
  { em: "em Mato Grosso do Sul", de: "de Mato Grosso do Sul", norteNordeste: false, termos: ["mato grosso do sul", "campo grande", "corumba"] },
  { em: "em Mato Grosso", de: "de Mato Grosso", norteNordeste: false, termos: ["mato grosso", "cuiaba"] },
  { em: "na Paraíba", de: "da Paraíba", norteNordeste: false, termos: ["paraiba", "joao pessoa"] },
  { em: "na Bahia", de: "da Bahia", norteNordeste: false, termos: ["bahia", "salvador", "baiano", "baianos"] },
  { em: "em Pernambuco", de: "de Pernambuco", norteNordeste: false, termos: ["pernambuco", "recife"] },
  { em: "em Alagoas", de: "de Alagoas", norteNordeste: false, termos: ["alagoas", "maceio"] },
  { em: "em Sergipe", de: "de Sergipe", norteNordeste: false, termos: ["sergipe", "aracaju"] },
  { em: "no Espírito Santo", de: "do Espírito Santo", norteNordeste: false, termos: ["espirito santo", "vitoria", "capixaba", "capixabas"] },
  { em: "no Rio de Janeiro", de: "do Rio de Janeiro", norteNordeste: false, termos: ["rio de janeiro", "fluminense"] },
  { em: "em São Paulo", de: "de São Paulo", norteNordeste: false, termos: ["sao paulo", "paulista"] },
  { em: "no Paraná", de: "do Paraná", norteNordeste: false, termos: ["parana", "paranagua", "curitiba", "paranaense"] },
  { em: "em Santa Catarina", de: "de Santa Catarina", norteNordeste: false, termos: ["santa catarina", "florianopolis", "itajai", "catarinense"] },
  { em: "em Minas Gerais", de: "de Minas Gerais", norteNordeste: false, termos: ["minas gerais", "mineiro", "mineiros"] },
  { em: "em Goiás", de: "de Goiás", norteNordeste: false, termos: ["goias", "goiania"] },
  { em: "no Tocantins", de: "do Tocantins", norteNordeste: false, termos: ["tocantins", "palmas"] },
  { em: "em Rondônia", de: "de Rondônia", norteNordeste: false, termos: ["rondonia", "porto velho"] },
  { em: "no Acre", de: "do Acre", norteNordeste: false, termos: ["acre", "rio branco"] },
  { em: "em Roraima", de: "de Roraima", norteNordeste: false, termos: ["roraima", "boa vista"] },
  { em: "no Distrito Federal", de: "do Distrito Federal", norteNordeste: false, termos: ["distrito federal", "brasilia"] },
];

export function detectarEstado(original: string): Estado | undefined {
  const t = norm(original);
  return ESTADOS.find((e) => (e.nomeExato?.test(original) ?? false) || tem(t, e.termos));
}

// ---------- Seca ----------

const SECA = [
  "seca", "secas", "estiagem", "vazante", "vazante historica", "rio secando", "rios secando", "rio seco",
  "rios secos", "rio seca", "rios secam", "nivel do rio", "nivel dos rios", "nivel baixo", "cota minima",
  "mortandade", "peixes mortos", "peixe morto", "estiagem severa",
];
const PEIXE_MORTO = ["mortandade", "mortandade de peixes", "peixes mortos", "peixe morto", "toneladas de peixes"];
const PESCADOR = ["pescador", "pescadores", "pescadora", "pescadoras", "pesca", "pesca artesanal", "colonia de pescadores"];
const NAVEGACAO = ["navegacao", "rotas de navegacao", "navegabilidade", "embarcacoes", "barcos", "balsas", "transporte fluvial", "hidrovia"];
const RIBEIRINHO = ["ribeirinho", "ribeirinhos", "ribeirinha", "ribeirinhas", "comunidades isoladas", "comunidade isolada", "isoladas", "isolamento"];
const RIO_BAIXO = ["nivel do rio", "nivel dos rios", "nivel baixo", "vazante", "vazante historica", "rio secando", "rios secando", "rio seco", "rios secos", "rios secam", "cota minima"];
const PEIXE = ["peixe", "peixes", "pescado"];
const AGRO = ["lavoura", "lavouras", "safra", "agricultor", "agricultores", "plantacao", "plantacoes", "colheita", "gado", "rebanho", "pecuaria", "produtor rural", "produtores rurais", "milho", "feijao", "soja"];

/**
 * Seca no Norte/Nordeste que afeta peixe, rio, navegação de comunidade ou pescador.
 * Seca de agricultura sem ligação com pesca não entra.
 */
export function ehSecaQueAfetaPesca(original: string): boolean {
  const t = norm(original);
  if (!tem(t, SECA)) return false;
  const estado = detectarEstado(original);
  const regiao = estado?.norteNordeste ?? tem(t, ["amazonia", "amazonica", "norte", "nordeste", "semiarido"]);
  if (!regiao) return false;
  const ligacaoPesca = tem(t, [...PEIXE, ...PEIXE_MORTO, ...PESCADOR, ...NAVEGACAO, ...RIBEIRINHO]);
  const rioBaixo = tem(t, RIO_BAIXO);
  if (!ligacaoPesca && !rioBaixo) return false;
  // Seca só de agricultura (lavoura, gado...) sem peixe, pescador, ribeirinho ou navegação: fora.
  if (tem(t, AGRO) && !ligacaoPesca) return false;
  return true;
}

// ---------- Reivindicação ----------

const PROTESTO = [
  "manifestacao", "manifestacoes", "protesto", "protestos", "protestam", "protestaram", "mobilizacao",
  "mobilizam", "passeata", "bloqueiam", "interditam", "ato publico", "fazem ato", "realizam ato",
  "ato de protesto", "acampamento",
];
/**
 * Título que nega ou adia o fato: o Radar não monta texto próprio, para não afirmar o que não
 * aconteceu ("bloqueio" também saiu da lista: bloqueio de benefício não é protesto).
 */
const NAO_ACONTECEU = [
  "cancelado", "cancelada", "cancelam", "adiado", "adiada", "adiam", "suspendem", "desmente", "desmentem",
  "nega", "negam", "falso", "falsa", "fake", "boato", "nao houve", "encerram", "encerrado", "encerrada",
];
const COBRANCA = [
  "cobram", "cobra", "cobrou", "cobraram", "reclamam", "reclama", "reclamacao", "reclamacoes", "denunciam",
  "denuncia", "denunciaram", "reivindicam", "reivindica", "reivindicacao", "reivindicacoes", "pedem", "exigem",
  "exige", "criticam", "critica", "queixa", "queixas", "revolta", "insatisfacao",
];
const AUDIENCIA = ["audiencia publica", "audiencias publicas"];
const REUNIAO = ["reuniao", "oficio", "oficios", "documento entregue", "carta"];
const ENTIDADE = [
  "colonia de pescadores", "colonia dos pescadores", "colonia z", "sindicato dos pescadores", "sindicato de pescadores",
  "associacao de pescadores", "associacao dos pescadores", "federacao dos pescadores", "federacao de pescadores",
  "confederacao nacional dos pescadores", "cnpa", "movimento dos pescadores", "mpp", "entidades da pesca",
];

interface Assunto {
  termos: string[];
  nome: string; // usado em "sobre ..."
}
const ASSUNTOS: Assunto[] = [
  { termos: ["entrevista", "entrevistas"], nome: "as entrevistas do Seguro-Defeso" },
  { termos: ["seguro defeso", "defeso"], nome: "o Seguro-Defeso" },
  { termos: ["rgp", "carteira de pescador", "carteira do pescador", "carteira suspensa", "carteiras suspensas", "carteira cancelada", "registro geral da pesca", "pesqbrasil"], nome: "o RGP (carteira de pescador)" },
  { termos: ["beneficio negado", "beneficios negados", "beneficio atrasado", "atraso", "atrasos", "atrasado", "atrasados", "inss", "aposentadoria", "beneficio", "beneficios", "pagamento", "pagamentos"], nome: "benefícios atrasados ou negados" },
  { termos: ["venda de peixe", "venda do peixe", "venda do pescado", "venda de pescado", "preco do peixe", "preco do pescado", "atravessador", "atravessadores", "feira", "mercado", "proibicao da venda", "proibicao de venda", "comercializacao"], nome: "a venda do pescado" },
  { termos: ["direitos", "direito", "licenca", "licencas", "territorio", "territorios", "area de pesca", "areas de pesca", "fiscalizacao", "multa", "multas", "apreensao"], nome: "direitos da categoria" },
];

interface Orgao {
  termos: string[];
  nome: string;
}
const ORGAOS: Orgao[] = [
  { termos: ["mpa", "ministerio da pesca"], nome: "o Ministério da Pesca" },
  { termos: ["mte", "ministerio do trabalho"], nome: "o Ministério do Trabalho" },
  { termos: ["inss"], nome: "o INSS" },
  { termos: ["prefeitura", "prefeito", "prefeita"], nome: "a prefeitura" },
  { termos: ["governo do estado", "governador", "governadora"], nome: "o governo do estado" },
  { termos: ["ibama", "icmbio"], nome: "órgãos ambientais" },
];

interface Reivindicacao {
  tipo: "protesto" | "audiencia" | "reuniao" | "cobranca";
  assunto: Assunto | undefined;
  orgao: Orgao | undefined;
  entidade: boolean;
}

/**
 * Manifestação, reclamação ou cobrança que envolve pescador ou entidade de pescadores
 * e fala de um direito da categoria. Sem pescador envolvido, não entra.
 */
export function detectarReivindicacao(original: string): Reivindicacao | undefined {
  const t = norm(original);
  const entidade = tem(t, ENTIDADE);
  const pescador = entidade || tem(t, ["pescador", "pescadores", "pescadora", "pescadoras", "marisqueiras", "marisqueiros"]);
  if (!pescador) return undefined;

  if (tem(t, NAO_ACONTECEU)) return undefined;

  const assunto = ASSUNTOS.find((a) => tem(t, a.termos));
  const orgao = ORGAOS.find((o) => tem(t, o.termos));

  if (tem(t, PROTESTO)) return { tipo: "protesto", assunto, orgao, entidade };
  if (tem(t, AUDIENCIA)) return { tipo: "audiencia", assunto, orgao, entidade };
  if (entidade && tem(t, REUNIAO) && (assunto || orgao)) return { tipo: "reuniao", assunto, orgao, entidade };
  // Cobrança só conta quando há um assunto de direito da categoria
  // ("famílias cobram respostas sobre pescadores desaparecidos" fica de fora).
  if (tem(t, COBRANCA) && assunto) return { tipo: "cobranca", assunto, orgao, entidade };
  return undefined;
}

// ---------- Título e resumo próprios ----------

function juntar(itens: string[]): string {
  if (itens.length <= 1) return itens[0] ?? "";
  return `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`;
}

function minuscula(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function rodape(fonte: string): string {
  return `Resumo do Radar da Pesca. A reportagem completa é de ${fonte}: abra o link para ler na fonte original.`;
}

function textoSeca(original: string, fonte: string): TextoProprio {
  const t = norm(original);
  const estado = detectarEstado(original);
  const onde = estado?.em ?? (tem(t, ["amazonia", "amazonica"]) ? "na Amazônia" : "no Norte e Nordeste");
  const efeitos: string[] = [];
  if (tem(t, PEIXE_MORTO)) efeitos.push("peixes mortos");
  if (tem(t, RIO_BAIXO)) efeitos.push("rios em nível baixo");
  if (tem(t, NAVEGACAO)) efeitos.push("navegação prejudicada");
  if (tem(t, RIBEIRINHO)) efeitos.push("comunidades ribeirinhas isoladas");
  if (tem(t, PESCADOR)) efeitos.push("pescadores afetados");
  if (efeitos.length === 0) efeitos.push("impacto nos rios e na pesca");

  return {
    tema: "seca",
    title: `Seca ${onde}: ${juntar(efeitos.slice(0, 2))}`,
    summary: `Segundo ${fonte}, a seca ${onde} traz ${juntar(efeitos)}. ${rodape(fonte)}`,
  };
}

function textoReivindicacao(r: Reivindicacao, original: string, fonte: string): TextoProprio {
  const estado = detectarEstado(original);
  const quem = r.entidade ? "Entidades de pescadores" : "Pescadores";
  const quemDe = estado ? `${quem} ${estado.de}` : quem;
  const sobre = r.assunto?.nome ?? "direitos da categoria";
  const aQuem = r.orgao ? ` ${r.orgao.nome}` : "";
  const deQuem = r.orgao ? ` de ${r.orgao.nome}` : "";
  const ehVenda = r.assunto?.nome === "a venda do pescado";

  let title: string;
  let frase: string;
  switch (r.tipo) {
    case "protesto":
      title = `Protesto de pescadores${estado ? ` ${estado.em}` : ""}: ${sobre.replace(/^(o|a|os|as) /, "")}`;
      frase = `pescadores${estado ? ` ${estado.em}` : ""} fizeram protesto sobre ${sobre}${r.orgao ? `, com cobrança a ${r.orgao.nome}` : ""}`;
      break;
    case "audiencia":
      title = `Audiência pública${estado ? ` ${estado.em}` : ""} trata de ${sobre.replace(/^(o|a|os|as) /, "")} dos pescadores`;
      frase = `uma audiência pública${estado ? ` ${estado.em}` : ""} discutiu ${sobre} com pescadores`;
      break;
    case "reuniao":
      title = `${quemDe} levam pedido sobre ${sobre.replace(/^(o|a|os|as) /, "")}${aQuem ? ` a${aQuem}` : ""}`;
      frase = `${minuscula(quemDe)} levaram${aQuem ? ` a${aQuem}` : ""} pedidos sobre ${sobre}`;
      break;
    default:
      title = ehVenda ? `${quemDe} reclamam da venda do pescado` : `${quemDe} cobram solução${deQuem} sobre ${sobre.replace(/^(o|a|os|as) /, "")}`;
      frase = ehVenda
        ? `${minuscula(quemDe)} reclamam das condições de venda do pescado`
        : `${minuscula(quemDe)} cobram solução${deQuem} sobre ${sobre}`;
  }
  // Corrige "a o" / "a a" gerado em "levam a o Ministério".
  title = title.replace(/ a o /g, " ao ").replace(/ a a /g, " à ").replace(/ de o /g, " do ").replace(/ de a /g, " da ").replace(/\s+/g, " ").trim();
  frase = frase.replace(/ a o /g, " ao ").replace(/ a a /g, " à ").replace(/ de o /g, " do ").replace(/ de a /g, " da ").replace(/\s+/g, " ").trim();

  return {
    tema: "reivindicacao",
    title,
    summary: `Segundo ${fonte}, ${frase}. ${rodape(fonte)}`,
  };
}

/**
 * Se a matéria é de um dos temas extras, devolve título e resumo próprios.
 * Caso contrário, undefined (a matéria segue como está).
 */
export function textoProprio(article: { title: string; summary: string; source: string }): TextoProprio | undefined {
  const resumoReal = article.summary.startsWith("Matéria publicada por") ? "" : article.summary;
  const original = `${article.title} ${resumoReal}`;
  const fonte = article.source || "outro veículo";
  if (ehSecaQueAfetaPesca(original)) return textoSeca(original, fonte);
  const r = detectarReivindicacao(original);
  if (r) return textoReivindicacao(r, original, fonte);
  return undefined;
}

/** Buscas novas no Google Notícias para esses temas. */
export const FEEDS_TEMAS_EXTRAS: string[] = [
  // Seca no Norte e Nordeste
  '"peixes mortos" OR "mortandade de peixes" seca Pará OR Amazonas OR Amapá',
  '"peixes mortos" OR "mortandade de peixes" seca OR estiagem Maranhão OR Piauí OR Ceará',
  'seca "nível do rio" OR "vazante histórica" OR "rio secando" Pará OR Amazonas OR Amapá',
  'seca OR estiagem "nível do rio" OR vazante OR "rio secando" Maranhão OR Piauí OR Ceará',
  'seca ribeirinhos isolados OR "rotas de navegação" OR navegação Amazônia OR Pará OR Amazonas',
  'seca pescadores afetados OR prejudicados Pará OR Amazonas OR Amapá OR Maranhão OR Piauí OR Ceará',
  // Manifestação e reclamação de pescadores (qualquer estado)
  'pescadores manifestação OR protesto OR mobilização OR "ato público"',
  'pescadores cobram OR reclamam OR denunciam "seguro-defeso" OR RGP OR entrevista',
  'pescadores "carteira suspensa" OR "RGP cancelado" OR "benefício negado" OR "benefício atrasado" OR "seguro-defeso atrasado"',
  'pescadores reclamam "preço do peixe" OR "preço do pescado" OR atravessador OR feira OR "venda de peixe"',
  '"proibição" "venda de peixe" OR "venda do pescado" pescadores',
  '"colônia de pescadores" OR "sindicato dos pescadores" OR "federação dos pescadores" cobra OR reivindica OR ofício',
  'pescadores "audiência pública" OR reunião MPA OR MTE OR INSS OR prefeitura OR "governo do estado"',
].map(
  (q) => `https://news.google.com/rss/search?q=${encodeURIComponent(q).replace(/%20/g, "+")}&hl=pt-BR&gl=BR&ceid=BR:pt-419`,
);
