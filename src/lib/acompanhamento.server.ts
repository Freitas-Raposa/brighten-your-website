import { parseRssXml, dedupeKey, ehDeFora, type FishingArticle } from "./fishing-news.server";
import {
  TOPIC_MAX_AGE_DAYS,
  TOPIC_QUERIES,
  cityQueries,
  matchesTopic,
  mentionsCity,
  type TopicId,
} from "./acompanhamento";

export interface AcompanhamentoResponse {
  articles: FishingArticle[];
  fetchedAt: string;
  unavailable: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;

async function searchGoogleNews(queries: string[]): Promise<{ items: FishingArticle[]; ok: number }> {
  const results = await Promise.allSettled(
    queries.map(async (q) => {
      const url = new URL("https://news.google.com/rss/search");
      url.search = new URLSearchParams({ q, hl: "pt-BR", gl: "BR", ceid: "BR:pt-419" }).toString();
      const response = await fetch(url, {
        signal: AbortSignal.timeout(12000),
        cache: "no-store",
        headers: { Accept: "application/rss+xml, application/xml" },
      });
      if (!response.ok) throw new Error(`Busca respondeu ${response.status}`);
      const xml = await response.text();
      if (!xml.includes("<rss")) throw new Error("Resposta inválida");
      return parseRssXml(xml); // matéria sem data não entra
    }),
  );
  return {
    items: results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])),
    ok: results.filter((r) => r.status === "fulfilled").length,
  };
}

/** Tira repetidas, tira velhas, ordena da mais nova para a mais antiga. Prefere a fonte oficial. */
export function cleanList(items: FishingArticle[], maxAgeDays: number, nowMs: number = Date.now()): FishingArticle[] {
  const oldest = nowMs - maxAgeDays * DAY_MS;
  const future = nowMs + 6 * 60 * 60 * 1000;
  const byKey = new Map<string, FishingArticle>();
  for (const item of items) {
    if (ehDeFora(item)) continue;
    const time = Date.parse(item.publishedAt);
    if (Number.isNaN(time) || time < oldest || time > future) continue;
    const key = dedupeKey(item.title);
    if (!key) continue;
    const existing = byKey.get(key);
    if (!existing || (item.official && !existing.official)) byKey.set(key, item);
  }
  return [...byKey.values()].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export async function fetchAcompanhamento(topic: TopicId): Promise<AcompanhamentoResponse> {
  const { items, ok } = await searchGoogleNews(TOPIC_QUERIES[topic]);
  const relevant = items.filter((item) => matchesTopic(topic, `${item.title} ${item.summary}`));
  return {
    articles: cleanList(relevant, TOPIC_MAX_AGE_DAYS[topic]).slice(0, 15),
    fetchedAt: new Date().toISOString(),
    unavailable: ok === 0,
  };
}

export async function fetchCidade(city: string): Promise<AcompanhamentoResponse> {
  const { items, ok } = await searchGoogleNews(cityQueries(city));
  // Só entra matéria que cita a cidade e fala de defeso/pescador.
  const relevant = items.filter(
    (item) =>
      mentionsCity(`${item.title} ${item.summary}`, city) &&
      (matchesTopic("entrevistas", `${item.title} ${item.summary}`) || /defeso/i.test(item.title)),
  );
  return {
    articles: cleanList(relevant, 365).slice(0, 15),
    fetchedAt: new Date().toISOString(),
    unavailable: ok === 0,
  };
}
