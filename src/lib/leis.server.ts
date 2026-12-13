import { parseRssXml, type FishingArticle } from "./fishing-news.server";
import { cleanList } from "./acompanhamento.server";
import { relevante } from "./busca.server";
import { consultasLeis, eLeiDaPesca, LEIS_DESTAQUE } from "./leis";

export interface LeisResponse {
  articles: FishingArticle[];
  fetchedAt: string;
  unavailable: boolean;
}

export async function fetchLeisPesca(term?: string): Promise<LeisResponse> {
  const results = await Promise.allSettled(
    consultasLeis(term).map(async (q) => {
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
  // Só fonte oficial, só assunto de lei + pesca e, na busca, só o que fala do termo.
  const bons = items.filter((a) => {
    const texto = `${a.title} ${a.summary}`;
    return a.official && eLeiDaPesca(texto) && (!term || relevante(texto, term));
  });
  const lista = cleanList(bons, term ? 3650 : 365);
  return {
    articles: term ? lista.slice(0, 30) : lista.slice(0, LEIS_DESTAQUE),
    fetchedAt: new Date().toISOString(),
    unavailable: results.every((r) => r.status === "rejected"),
  };
}
