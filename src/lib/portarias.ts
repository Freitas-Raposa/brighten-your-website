export const PORTARIA_REFRESH_MS = 5 * 60 * 1000;
/** Na lista inicial só entram portarias divulgadas nos últimos 6 meses. Na busca, todas. */
export const PORTARIA_MAX_AGE_DAYS = 180;
const DAY_MS = 24 * 60 * 60 * 1000;

export function portariaAgeDays(publishedAt: string, nowMs: number = Date.now()): number {
  const time = Date.parse(publishedAt);
  if (Number.isNaN(time)) return Number.POSITIVE_INFINITY;
  return Math.max(0, Math.floor((nowMs - time) / DAY_MS));
}

export function isRecentPortaria(publishedAt: string, nowMs: number = Date.now()): boolean {
  return portariaAgeDays(publishedAt, nowMs) <= PORTARIA_MAX_AGE_DAYS;
}

/** Texto curto de quanto tempo faz: "hoje", "há 3 dias", "há 2 meses", "há 1 ano". */
export function portariaAgeLabel(publishedAt: string, nowMs: number = Date.now()): string {
  const days = portariaAgeDays(publishedAt, nowMs);
  if (!Number.isFinite(days)) return "";
  if (days === 0) return "hoje";
  if (days === 1) return "ontem";
  if (days < 30) return `há ${days} dias`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? "há 1 mês" : `há ${months} meses`;
  const years = Math.floor(days / 365);
  return years <= 1 ? "há 1 ano" : `há ${years} anos`;
}

export function normalizePortariaText(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function isFishingPortaria(title: string): boolean {
  const text = normalizePortariaText(title);
  return (
    /\b(portarias?|instrucao normativa|instrucoes normativas)\b/.test(text) &&
    /\b(pesca|pesqueira|pesqueiro|pescadores?|pescadoras?|defeso|rgp|mpa|reap|piracema|camarao|camaroes|lagosta|caranguejo|tainha|pargo|aquicultura)\b/.test(text)
  );
}

export function portariaSearchQuery(term: string): string {
  const clean = term.trim().replace(/[\r\n]/g, " ").slice(0, 120);
  return `portaria (pesca OR pescador OR defeso OR RGP) ${clean}`.trim();
}

const STOPWORDS = new Set([
  "de", "do", "da", "dos", "das", "e", "o", "a", "os", "as", "em", "no", "na", "nos", "nas", "para", "por",
  "sobre", "numero", "n", "nr", "portaria", "portarias", "qual", "quando", "como", "que",
]);

/** Corta o final da palavra para casar singular/plural: camarao ~ camaroes, periodo ~ periodos. */
function stem(word: string): string {
  return /^\d+$/.test(word) ? word : word.slice(0, 5);
}

export function searchTokens(term: string): { numbers: string[]; words: string[] } {
  const tokens = normalizePortariaText(term)
    .split(/[^a-z0-9]+/)
    .filter((token) => token && !STOPWORDS.has(token));
  return {
    numbers: tokens.filter((token) => /^\d+$/.test(token)),
    words: tokens.filter((token) => !/^\d+$/.test(token)),
  };
}

/**
 * Número(s) da portaria têm que aparecer exatos (133 não casa com 1330).
 * Das outras palavras, basta a metade — antes exigia todas e quase nada aparecia.
 */
export function matchesPortariaSearch(text: string, term: string): boolean {
  const { numbers, words } = searchTokens(term);
  if (numbers.length === 0 && words.length === 0) return true;
  const textTokens = normalizePortariaText(text).split(/[^a-z0-9]+/).filter(Boolean);
  const textNumbers = new Set(textTokens.filter((token) => /^\d+$/.test(token)));
  const textStems = new Set(textTokens.map(stem));
  if (!numbers.every((number) => textNumbers.has(number))) return false;
  if (words.length === 0) return true;
  const hits = words.filter((word) => textStems.has(stem(word))).length;
  return hits >= Math.ceil(words.length / 2);
}

/** Busca mais curta para quando a frase completa não acha nada (ex.: "portaria 75 camarão defeso"). */
export function portariaShortQuery(term: string): string {
  const { numbers, words } = searchTokens(term);
  const keep = [...numbers, ...words.filter((word) => !["periodo", "seguro"].includes(word)).slice(0, 3)];
  return keep.length > 0 ? `portaria ${keep.join(" ")}` : "";
}

export function officialPortariaLinks(term: string) {
  const query = portariaSearchQuery(term);
  return [
    { label: "Diário Oficial da União", url: `https://www.in.gov.br/consulta/-/buscar/dou?q=${encodeURIComponent(query)}` },
    { label: "Ministério da Pesca", url: `https://www.gov.br/mpa/pt-br/search?SearchableText=${encodeURIComponent(`portaria ${term.trim()}`)}` },
    { label: "Buscar no Google · fontes oficiais", url: `https://www.google.com/search?q=${encodeURIComponent(`${query} (site:gov.br OR site:in.gov.br)`)}` },
  ];
}

export function newestPortarias<T extends { title: string; publishedAt: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = normalizePortariaText(item.title).replace(/[^a-z0-9]/g, "");
    if (!isFishingPortaria(item.title) || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}