import { parseRssXml, type FishingArticle } from "./fishing-news.server";
import { cleanList } from "./acompanhamento.server";
import { normalizePortariaText } from "./portarias";
import { palavrasChave } from "./busca";

export interface BuscaResponse {
  articles: FishingArticle[];
  fetchedAt: string;
  unavailable: boolean;
}

const PESCA = "(pesca OR pescador OR pescadores OR pescadora OR defeso OR pescado OR peixe OR aquicultura OR piscicultura)";

/** A matéria fala do que foi buscado? Número tem que bater exato; das palavras, basta a metade. */
export function relevante(text: string, term: string): boolean {
  const palavras = palavrasChave(term);
  if (palavras.length === 0) return true;
  const tokens = normalizePortariaText(text).split(/[^a-z0-9]+/).filter(Boolean);
  const numeros = new Set(tokens.filter((t) => /^\d+$/.test(t)));
  const radicais = new Set(tokens.map((t) => (/^\d+$/.test(t) ? t : t.slice(0, 5))));
  const nums = palavras.filter((w) => /^\d+$/.test(w));
  const words = palavras.filter((w) => !/^\d+$/.test(w));
  if (!nums.every((n) => numeros.has(n))) return false;
  if (words.length === 0) return true;
  const hits = words.filter((w) => radicais.has(w.slice(0, 5))).length;
  return hits >= Math.ceil(words.length / 2);
}

export async function fetchBuscaPesca(term: string): Promise<BuscaResponse> {
  const clean = term.trim().replace(/[\r\n]/g, " ").slice(0, 120);
  const queries = [`${clean} ${PESCA} when:365d`, `${clean} ${PESCA}`];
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
      return parseRssXml(xml);
    }),
  );
  const items = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  const found = items.filter((a) => relevante(`${a.title} ${a.summary}`, clean));
  return {
    articles: cleanList(found, 3650).slice(0, 20),
    fetchedAt: new Date().toISOString(),
    unavailable: results.every((r) => r.status === "rejected"),
  };
}
