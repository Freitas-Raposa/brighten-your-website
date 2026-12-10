import { afterEach, describe, expect, it, vi } from "vitest";
import { palavrasChave, sugestoesDeBusca } from "@/lib/busca";
import { fetchBuscaPesca, relevante } from "@/lib/busca.server";

afterEach(() => vi.unstubAllGlobals());
const dias = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toUTCString();

describe("Busca livre sobre a pesca", () => {
  it("tira palavras vazias e sugere termos mais curtos", () => {
    expect(palavrasChave("quero saber quando vai ter entrevista do defeso em Raposa")).toEqual(["entrevista", "defeso", "raposa"]);
    expect(sugestoesDeBusca("periodo do seguro defeso do camarao portaria 75")).toContain("periodo seguro");
    expect(sugestoesDeBusca("tainha")).toContain("tainha pesca");
  });

  it("acha notícia relevante e descarta a que não fala do assunto", () => {
    expect(relevante("Pescadores de Raposa fazem entrevista do defeso", "entrevista defeso Raposa")).toBe(true);
    expect(relevante("Festa junina em Raposa", "entrevista defeso Raposa")).toBe(false);
    expect(relevante("Portaria 175 sobre camarão", "portaria 75 camarão")).toBe(false);
  });

  it("traz o link da notícia encontrada", async () => {
    const xml = `<rss><channel><item><title>Defeso do camarão começa no Maranhão</title><link>https://noticia</link><pubDate>${dias(3)}</pubDate></item></channel></rss>`;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(xml)));
    const r = await fetchBuscaPesca("defeso camarão");
    expect(r.articles.map((a) => a.url)).toEqual(["https://noticia"]);
  });

  it("não encontrando nada, devolve lista vazia (o site mostra as dicas)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<rss><channel></channel></rss>")));
    const r = await fetchBuscaPesca("xyzabc");
    expect(r.articles).toEqual([]);
    expect(r.unavailable).toBe(false);
  });
});
