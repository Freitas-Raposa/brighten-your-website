import {
  MAX_NEWS_AGE_DAYS,
  isOfficialSource,
  sortNewestFirst,
  splitRecentAndArchivedArticles,
  type NewsCategory,
} from "./fishing-news";
import { foraDoAssunto } from "./fora-do-assunto";
import { avisosAtivos } from "./avisos-radar";
import {
  FEEDS_TEMAS_EXTRAS,
  detectarEstado,
  ehSecaQueAfetaPesca,
  textoProprio,
  type TemaExtra,
} from "./fishing-news-temas";

export type { NewsCategory };

export interface FishingArticle {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  category: Exclude<NewsCategory, "todas">;
  /** Endereço do site que publicou (vem da tag <source url="..."> do Google Notícias). */
  sourceUrl?: string | undefined;
  /** true quando a matéria é de órgão público (gov.br, leg.br, Agência Gov...). */
  official?: boolean;
  /** Seca no Norte/Nordeste ou reclamação de pescadores: título e resumo são do Radar. */
  tema?: TemaExtra;
  /** Título publicado pela fonte, quando o Radar usa título próprio (só no servidor). */
  tituloOriginal?: string;
  /** O site da fonte não foi confirmado (arquivo de notícias, 25/12/2026). */
  naoConfirmada?: true;
}

export interface FishingNewsResponse {
  articles: FishingArticle[];
  fetchedAt: string;
  isLive: boolean;
  /** true quando quase todas as buscas responderam. */
  completa: boolean;
}

const BASE_FEEDS = [
  "https://news.google.com/rss/search?q=pesca+OR+pescadores+Maranh%C3%A3o&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=defeso+OR+seguro-defeso+Maranh%C3%A3o&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+%22S%C3%A3o+Lu%C3%ADs%22+OR+Raposa+OR+Alc%C3%A2ntara+OR+Tut%C3%B3ia+OR+%22Baixada+Maranhense%22&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=%22seguro-defeso%22+OR+%22seguro+defeso%22+pescador+artesanal+INSS&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=RGP+OR+%22carteira+de+pescador%22+suspens%C3%A3o+OR+reativa%C3%A7%C3%A3o+OR+PesqBrasil&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+OR+pescadores+%22C%C3%A2mara+dos+Deputados%22+OR+%22Senado+Federal%22+OR+%22projeto+de+lei%22&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=portaria+pesca+OR+pescadores+OR+MPA+OR+IBAMA&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=%22nova+portaria%22+OR+%22portaria+interministerial%22+pesca+OR+defeso+OR+RGP&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+esportiva+Brasil&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+defeso+OR+piracema+Brasil&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pescaria+tucunare+OR+dourado+OR+mar+Brasil&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+mundial+OR+internacional+OR+FAO+OR+oceanos&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=entrevista+seguro-defeso+pescador+artesanal+Maranh%C3%A3o&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=agendamento+OR+convoca%C3%A7%C3%A3o+entrevista+seguro-defeso+pescador&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=entrevista+defeso+%22Emprega+Brasil%22+OR+MTE+OR+SINE+pescador+artesanal&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=piscicultura+OR+%22cria%C3%A7%C3%A3o+de+peixes%22+tanque+Brasil&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=piscicultura+OR+aquicultura+Maranh%C3%A3o&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=%22tanque-rede%22+OR+til%C3%A1pia+OR+tambaqui+cria%C3%A7%C3%A3o+Brasil&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+artesanal+Brasil&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=seguro-defeso+pescador+Brasil&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+artesanal+Par%C3%A1+OR+Amazonas+OR+Amaz%C3%B4nia&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+artesanal+Bahia+OR+Cear%C3%A1+OR+Pernambuco+OR+Nordeste&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+Pantanal+OR+%22Mato+Grosso%22+OR+dourado+OR+pintado&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+%22Santa+Catarina%22+OR+%22Rio+Grande+do+Sul%22+OR+sardinha+OR+Sul&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  // Fontes oficiais: só sites de governo, Congresso e Agência Gov
  "https://news.google.com/rss/search?q=pesca+OR+pescador+OR+pescadores+OR+defeso+site%3Agov.br&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=%22seguro-defeso%22+OR+%22pescador+artesanal%22+site%3Agov.br&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+OR+pescador+OR+defeso+site%3Aagenciagov.ebc.com.br&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  "https://news.google.com/rss/search?q=pesca+OR+pescador+OR+defeso+site%3Aleg.br&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  // Seca no Norte/Nordeste e reclamações de pescadores (19/12/2026)
  ...FEEDS_TEMAS_EXTRAS,
];

/**
 * O Google Notícias ordena a busca por relevância e devolve matérias de meses
 * atrás. O operador "when:" limita a busca aos últimos dias.
 */
export const RSS_RECENCY = "when:14d";

export const MAX_RECENT_ARTICLES = 120;
export const MAX_ARCHIVED_ARTICLES = 200;

export function withRecency(feedUrl: string): string {
  const url = new URL(feedUrl);
  const q = url.searchParams.get("q") ?? "";
  if (!/\bwhen:\d+[hdmy]\b/.test(q)) url.searchParams.set("q", `${q} ${RSS_RECENCY}`.trim());
  return url.toString();
}

export const RSS_FEEDS = BASE_FEEDS.map(withRecency);

function decodeEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match?.[1] ? decodeEntities(match[1]) : "";
}

function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Procura palavras/expressões inteiras (sem acento). "mar" não casa com "março" nem "marca". */
function hasAny(text: string, terms: string[]): boolean {
  return terms.some((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
    return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`).test(text);
  });
}

export function classifyCategory(text: string): Exclude<NewsCategory, "todas"> {
  const t = normalizeText(text);
  const defesoOuPescador = hasAny(t, ["defeso", "seguro defeso", "pescador", "pescadores", "pescadora", "pescadoras", "rgp", "emprega brasil"]);
  if (hasAny(t, ["entrevista", "entrevistas"]) && defesoOuPescador) return "entrevistas";
  if (hasAny(t, ["agendamento", "convocacao", "convocados", "mutirao"]) && defesoOuPescador) return "entrevistas";
  if (
    hasAny(t, [
      "piscicultura", "psicultura", "aquicultura", "tanque rede", "tanques rede", "tanque de peixe",
      "criacao de peixe", "criacao de peixes", "tilapia", "tambaqui", "alevino", "alevinos",
    ])
  ) {
    return "piscicultura";
  }
  if (
    hasAny(t, [
      "maranhao", "maranhense", "maranhenses", "sao luis", "raposa", "alcantara", "tutoia",
      "barreirinhas", "baixada maranhense", "cururupu", "carutapera", "pinheiro", "viana",
      "humberto de campos", "primeira cruz", "apicum acu", "bacuri", "guimaraes",
    ])
  ) {
    return "maranhao";
  }
  if (
    hasAny(t, [
      "camara dos deputados", "senado federal", "congresso nacional", "projeto de lei", "tramitacao",
      "deputado", "deputada", "deputados", "senador", "senadora", "senadores",
    ])
  ) {
    return "congresso";
  }
  if (
    hasAny(t, [
      "seguro defeso", "pesqbrasil", "carteira de pescador", "carteira do pescador", "reativacao",
      "rgp", "inss", "seguro desemprego do pescador",
    ])
  ) {
    return "seguro_defeso";
  }
  // Defeso sem portaria/decreto (ex.: "defeso do camarão começa no Amazonas") é assunto do
  // pescador e vai para "Seguro-Defeso e RGP" (21/12/2026: o filtro aparecia com 0 itens).
  if (
    hasAny(t, ["defeso", "periodo de defeso", "piracema"]) &&
    !hasAny(t, ["portaria", "portarias", "instrucao normativa", "decreto", "diario oficial"])
  ) {
    return "seguro_defeso";
  }
  if (
    hasAny(t, [
      "portaria", "portarias", "instrucao normativa", "decreto", "diario oficial", "ministerio da pesca",
      "mpa", "defeso", "piracema", "ibama", "lei", "leis", "licenca", "fiscalizacao", "proibida", "proibicao",
      "cota", "cotas",
    ])
  ) {
    return "legislacao";
  }
  if (
    hasAny(t, [
      "mar", "litoral", "oceano", "oceanos", "praia", "costa", "costeira", "robalo", "atum", "alto mar",
      "lagosta", "camarao", "pargo", "tainha", "sardinha",
    ])
  ) {
    return "mar";
  }
  if (hasAny(t, ["torneio", "campeonato", "esportiva", "pesque e solte", "isca", "iscas", "recorde"])) {
    return "esportiva";
  }
  if (
    hasAny(t, [
      "mundial", "internacional", "fao", "europa", "eua", "estados unidos", "china", "exterior", "mundo",
    ])
  ) {
    return "mundo";
  }
  return "rios";
}

export function parseRssXml(xml: string, options: { requireValidDate?: boolean } = {}): FishingArticle[] {
  // Sem data confiável a matéria não entra (antes ela aparecia como "agora mesmo").
  const requireValidDate = options.requireValidDate ?? true;
  const items: FishingArticle[] = [];
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);

  for (const match of itemMatches) {
    const block = match[1] ?? "";
    const rawTitle = extractTag(block, "title");
    const link = extractTag(block, "link");
    const pubDate = extractTag(block, "pubDate");
    const sourceTag = extractTag(block, "source");
    const rawDesc = extractTag(block, "description");
    const sourceUrl = block.match(/<source[^>]*\burl="([^"]+)"/i)?.[1]?.replace(/&amp;/g, "&");

    if (!rawTitle || !link) continue;

    // Google News titles often end with " - Source Name"
    const parts = rawTitle.split(" - ");
    const source =
      sourceTag || (parts.length > 1 ? (parts[parts.length - 1] ?? "Portal de Notícias") : "Portal de Notícias");
    const title =
      parts.length > 1 && sourceTag && parts[parts.length - 1]?.trim() === sourceTag.trim()
        ? parts.slice(0, -1).join(" - ").trim()
        : rawTitle;

    const cleanSummary =
      rawDesc && rawDesc !== rawTitle && !rawDesc.startsWith(title)
        ? rawDesc.slice(0, 180)
        : `Matéria publicada por ${source}. Clique para ler a cobertura completa na fonte original.`;

    const parsedDate = pubDate ? new Date(pubDate) : new Date(Number.NaN);
    const validDate = !Number.isNaN(parsedDate.getTime());
    if (requireValidDate && !validDate) continue;
    const publishedAt = validDate ? parsedDate.toISOString() : new Date().toISOString();

    items.push({
      id: `${link}-${title}`.slice(0, 120),
      title,
      summary: cleanSummary,
      source,
      url: link,
      publishedAt,
      category: classifyCategory(`${title} ${cleanSummary}`),
      sourceUrl,
      official: isOfficialSource(sourceUrl, source),
    });
  }

  return items;
}

const PALAVRAS_DA_PESCA: string[] = [
  "pesca", "pescas", "pescar", "pescou", "pescam", "pescaria", "pescarias", "pesque", "pesqueiro", "pesqueiros",
  "pesqueira", "pesqueiras", "pescador", "pescadores", "pescadora", "pescadoras", "pescado", "pescados",
  "peixe", "peixes", "defeso", "seguro defeso", "piracema", "rgp", "pesqbrasil", "aquicultura", "aquicultor",
  "aquicultores", "piscicultura", "piscicultor", "piscicultores", "psicultura", "carcinicultura", "alevino",
  "alevinos", "tilapia", "tilapias", "tambaqui", "pirarucu", "tucunare", "robalo", "tainha", "sardinha",
  "atum", "pargo", "lagosta", "lagostas", "camarao", "camaroes", "caranguejo", "caranguejos", "caranguejo uca",
  "marisco", "mariscos", "marisqueira", "marisqueiras", "mariscagem", "sururu", "ostra", "ostras", "polvo",
  "polvos", "fisgado", "fisgada", "fisgou", "anzol", "tarrafa", "ministerio da pesca", "mpa", "piscicola",
];

/** A notícia é mesmo sobre pesca? Olha o título (e o resumo, quando ele não é o texto padrão). */
export function isFishingArticle(article: Pick<FishingArticle, "title" | "summary">): boolean {
  const resumoReal = article.summary.startsWith("Matéria publicada por") ? "" : article.summary;
  const texto = `${article.title} ${resumoReal}`;
  // Seca no Norte/Nordeste que afeta rio, navegação de ribeirinhos ou pescador também entra.
  return hasAny(normalizeText(texto), PALAVRAS_DA_PESCA) || ehSecaQueAfetaPesca(texto);
}

/** Países e termos que mostram que a matéria é de fora do Brasil (sem acento). */
const ESTRANGEIRO: string[] = [
  "vietna", "vietname", "vietnam", "vietnamita", "vietnamitas", "china", "chines", "chinesa", "chineses",
  "chile", "chileno", "chilena", "chilenos", "peruano", "peruana", "equador", "equatoriano", "noruega",
  "noruegues", "norueguesa", "japao", "japones", "japonesa", "india", "indiano", "indonesia", "tailandia",
  "filipinas", "bangladesh", "malasia", "taiwan", "coreia", "coreia do sul", "russia", "russo", "russa",
  "estados unidos", "eua", "americano", "americana", "canada", "canadense", "mexico", "mexicano", "argentina",
  "argentino", "uruguai", "uruguaio", "paraguai", "paraguaio", "bolivia", "colombia", "venezuela",
  "portugal", "portugues", "portuguesa", "espanha", "espanhol", "espanhola", "franca", "frances", "francesa",
  "italia", "italiano", "reino unido", "inglaterra", "escocia", "islandia", "dinamarca", "holanda",
  "alemanha", "europa", "europeu", "europeia", "uniao europeia", "asia", "asiatico", "africa", "africano",
  "angola", "mocambique", "marrocos", "senegal", "nigeria", "egito", "turquia", "australia",
  "nova zelandia", "alasca", "antartida", "artico", "quenia", "guine bissau", "cabo verde", "kerala", "cuanza",
  "acores", "baleares", "menorca", "catalunha", "galiza", "generalitat", "mediterraneo", "fao", "onu", "mundial", "internacional",
];

/** Sinais de que a matéria é do Brasil. */
const DO_BRASIL: string[] = [
  "brasil", "brasileiro", "brasileira", "brasileiros", "brasileiras", "ministerio da pesca", "mpa", "ibama",
  "icmbio", "inss", "mte", "rgp", "seguro defeso", "pesqbrasil", "embrapa", "amazonia", "pantanal",
  "nordeste", "sudeste", "camara dos deputados", "senado federal", "congresso nacional", "governo federal",
  "colonia de pescadores", "colonia dos pescadores", "sindicato dos pescadores",
];

/**
 * Notícia de fora do Brasil, sem ligação com a pesca brasileira? (21/12/2026: tilápia do Vietnã
 * apareceu no destaque.) Fica de fora da lista, do arquivo e do destaque.
 */
export function ehEstrangeiraSemBrasil(
  article: Pick<FishingArticle, "title" | "summary" | "sourceUrl" | "source" | "official">,
): boolean {
  const resumoReal = article.summary.startsWith("Matéria publicada por") ? "" : article.summary;
  const original = `${article.title} ${resumoReal}`;
  const t = normalizeText(original);
  if (!hasAny(t, ESTRANGEIRO)) return false;
  if (article.official) return false;
  if (hasAny(t, DO_BRASIL)) return false;
  if (detectarEstado(original)) return false;
  return true;
}

/** Não é da pesca brasileira: vale para todas as listas do Radar e para o arquivo. */
export function ehDeFora(
  article: Pick<FishingArticle, "title" | "summary" | "sourceUrl" | "source" | "official">,
): boolean {
  return foraDoAssunto(article) || ehEstrangeiraSemBrasil(article);
}

/** Seca e reclamações de pescadores: troca título e resumo do veículo por texto próprio do Radar. */
export function applyOwnText(article: FishingArticle): FishingArticle {
  const proprio = textoProprio(article);
  if (!proprio) return article;
  return {
    ...article,
    title: proprio.title,
    summary: proprio.summary,
    tema: proprio.tema,
    tituloOriginal: article.title,
  };
}

/** Chave para não repetir a mesma matéria vinda de buscas diferentes. */
export function dedupeKey(title: string): string {
  return normalizeText(title).replace(/[^a-z0-9]/g, "").slice(0, 70);
}

export function selectFreshArticles(
  articles: FishingArticle[],
  nowMs: number = Date.now(),
): FishingArticle[] {
  const oldest = nowMs - MAX_NEWS_AGE_DAYS * 24 * 60 * 60 * 1000;
  const future = nowMs + 6 * 60 * 60 * 1000; // tolera pequenas diferenças de fuso
  const byKey = new Map<string, FishingArticle>();

  for (const article of articles) {
    const time = new Date(article.publishedAt).getTime();
    if (Number.isNaN(time) || time < oldest || time > future) continue;
    const key = dedupeKey(article.title);
    if (!key) continue;
    const existing = byKey.get(key);
    // Se a mesma matéria vier de duas fontes, fica a oficial.
    if (!existing || (article.official && !existing.official)) byKey.set(key, article);
  }

  // Ordena por DATA antes de cortar: assim nunca sobra notícia velha no lugar de nova.
  return sortNewestFirst([...byKey.values()]);
}

export async function fetchFishingNews(): Promise<FishingNewsResponse> {
  const results = await Promise.allSettled(
    RSS_FEEDS.map(async (feedUrl) => {
      const response = await fetch(feedUrl, {
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
        headers: {
          "User-Agent": "RadarDaPesca/1.0 (+https://radardapesca.aquadastro.online)",
          Accept: "application/rss+xml, application/xml, text/xml",
        },
      });
      if (!response.ok) {
        throw new Error(`Feed returned ${response.status}`);
      }
      const xml = await response.text();
      return parseRssXml(xml);
    }),
  );

  const all = results.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
  // Só entra o que fala de pesca (antes passava Covid, posse do presidente, etc.).
  // A troca para texto próprio vem DEPOIS de tirar as repetidas (que usa o título original).
  // Notícia de outro país sem ligação com a pesca do Brasil também fica de fora (21/12/2026).
  const fresh = selectFreshArticles(
    all.filter((a) => isFishingArticle(a) && !ehDeFora(a)),
  ).map(applyOwnText);

  // Antes cortava em 120 no total: com muita notícia nova, o arquivo (/arquivo) ficava vazio.
  // Agora guarda até 120 recentes E até 200 anteriores, separadas.
  const { recent, archived } = splitRecentAndArchivedArticles(
    sortNewestFirst([...avisosAtivos(), ...fresh]),
  );
  const articles = [...recent.slice(0, MAX_RECENT_ARTICLES), ...archived.slice(0, MAX_ARCHIVED_ARTICLES)];

  // Nada de notícia inventada: se a busca falhar, a página mostra que está sem notícias.
  return {
    articles,
    fetchedAt: new Date().toISOString(),
    isLive: results.some((result) => result.status === "fulfilled"),
    completa: results.filter((r) => r.status === "fulfilled").length >= results.length * 0.95,
  };
}
