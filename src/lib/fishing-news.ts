import { queryOptions } from "@tanstack/react-query";
import { getFishingNews } from "./fishing-news.functions";

export type NewsCategory =
  | "todas"
  | "entrevistas"
  | "maranhao"
  | "seguro_defeso"
  | "piscicultura"
  | "congresso"
  | "legislacao"
  | "esportiva"
  | "rios"
  | "mar"
  | "mundo";

export const CATEGORY_LABELS: Record<NewsCategory, string> = {
  todas: "Todas",
  entrevistas: "Entrevistas do Defeso",
  maranhao: "Maranhão",
  seguro_defeso: "Seguro-Defeso e RGP",
  piscicultura: "Piscicultura",
  congresso: "Câmara e Senado",
  legislacao: "Portarias",
  esportiva: "Pesca Esportiva",
  rios: "Rios e Lagos",
  mar: "Mar e Costa",
  mundo: "Brasil e Mundo",
};

export const CATEGORY_ORDER: NewsCategory[] = [
  "todas",
  "entrevistas",
  "maranhao",
  "seguro_defeso",
  "piscicultura",
  "congresso",
  "legislacao",
  "esportiva",
  "rios",
  "mar",
  "mundo",
];

/** Dia (no fuso de Brasília) em que a matéria foi publicada, ex.: "2026-12-09". */
export function publishedDayKey(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Ordena da mais nova para a mais antiga. Entrevistas do Defeso e Maranhão
 * ganham destaque só entre as matérias do MESMO dia — uma notícia antiga
 * nunca passa na frente de uma notícia nova.
 */
export function prioritizeArticles<T extends { category: string; publishedAt: string }>(
  articles: T[],
): T[] {
  const rank = (category: string): number => {
    if (category === "entrevistas") return 0;
    if (category === "maranhao") return 1;
    return 2;
  };
  return [...articles].sort((a, b) => {
    const dayA = publishedDayKey(a.publishedAt);
    const dayB = publishedDayKey(b.publishedAt);
    if (dayA !== dayB) return dayA < dayB ? 1 : -1;
    const rankDiff = rank(a.category) - rank(b.category);
    if (rankDiff !== 0) return rankDiff;
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });
}

const TERMOS_DEFESO_RGP = [
  "defeso", "seguro defeso", "piracema", "rgp", "pesqbrasil", "carteira de pescador",
  "carteira do pescador", "registro geral da pesca",
];

function temTermo(text: string, terms: string[]): boolean {
  const t = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return terms.some((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
    return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`).test(t);
  });
}

/**
 * A notícia entra no filtro escolhido? "Seguro-Defeso e RGP" também pega toda notícia que
 * fala de defeso, piracema ou RGP, mesmo que a etiqueta dela seja outra (Maranhão, Portarias...).
 */
export function combinaComCategoria(
  article: { category: string; title: string; summary: string },
  categoria: NewsCategory,
): boolean {
  if (categoria === "todas" || article.category === categoria) return true;
  if (categoria === "seguro_defeso") {
    return temTermo(`${article.title} ${article.summary}`, TERMOS_DEFESO_RGP);
  }
  return false;
}

/** Destaque do topo: a primeira que não é "Brasil e Mundo" nem tem fonte não confirmada. */
export function escolherDestaque<T extends { category: string; naoConfirmada?: true }>(
  articles: T[],
): number {
  const i = articles.findIndex((a) => a.category !== "mundo" && !a.naoConfirmada);
  return i;
}

/** Ordem pura por data, da mais nova para a mais antiga. */
export function sortNewestFirst<T extends { publishedAt: string }>(articles: T[]): T[] {
  return [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export const AUTO_REFRESH_INTERVAL_MS = 5 * 60 * 1000;
export const RECENT_NEWS_DAYS = 3;
/** Matérias mais velhas que isso não entram no site (nem no arquivo). */
export const MAX_NEWS_AGE_DAYS = 45;
/** Quando não há nada nos últimos 3 dias, a capa mostra as de até 15 dias. */
export const FALLBACK_NEWS_DAYS = 15;

/** Domínios de órgãos públicos: governo federal, estados, Congresso, Diário Oficial. */
export function isOfficialSource(sourceUrl: string | undefined, sourceName = ""): boolean {
  if (sourceUrl) {
    try {
      const host = new URL(sourceUrl).hostname.toLowerCase();
      // Com endereço, só o domínio decide: um blog chamado "INSS Notícias" não é oficial.
      return (
        host.endsWith(".gov.br") ||
        host === "gov.br" ||
        host.endsWith(".leg.br") ||
        host.endsWith(".jus.br") ||
        host.endsWith(".mp.br") ||
        host === "agenciagov.ebc.com.br" ||
        host === "agenciabrasil.ebc.com.br"
      );
    } catch {
      // url inválida: segue para o nome
    }
  }
  const name = sourceName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return /^(agencia gov|agencia brasil|gov\.br|ministerio d[aoe]s? |camara dos deputados|senado federal|agencia senado|agencia camara|diario oficial|ibama|icmbio|inss|governo d[oe] )/.test(
    name,
  );
}

export function splitRecentAndArchivedArticles<T extends { publishedAt: string }>(
  articles: T[],
  nowMs: number = Date.now(),
): { recent: T[]; archived: T[] } {
  const cutoffMs = nowMs - RECENT_NEWS_DAYS * 24 * 60 * 60 * 1000;
  const recent: T[] = [];
  const archived: T[] = [];

  for (const article of articles) {
    const time = new Date(article.publishedAt).getTime();
    if (Number.isNaN(time) || time >= cutoffMs) {
      recent.push(article);
    } else {
      archived.push(article);
    }
  }

  return { recent, archived };
}

export const fishingNewsQueryOptions = queryOptions({
  queryKey: ["fishing-news"],
  queryFn: () => getFishingNews(),
  staleTime: 2 * 60 * 1000,
  refetchInterval: AUTO_REFRESH_INTERVAL_MS,
  refetchOnWindowFocus: true,
});

export function formatPublishedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recente";

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  if (diffMinutes < 1) return "Agora mesmo";
  if (diffMinutes < 60) return `há ${diffMinutes} min`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `há ${diffHours} ${diffHours === 1 ? "hora" : "horas"}`;

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    timeZone: "America/Sao_Paulo",
  }).format(date);
}