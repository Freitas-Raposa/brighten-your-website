import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MUNICIPIOS_MA,
  PUBLICACOES_OFICIAIS,
  CICLO_ATUAL,
  ciclosDaCidade,
  cicloAtualPublicado,
  cidadesCitadasMA,
  publicacoesDaCidade,
  REFERENCIAS,
  TOPIC_QUERIES,
  cityQueries,
  findMunicipioMA,
  matchesTopic,
  mentionsCity,
} from "@/lib/acompanhamento";
import { cleanList, fetchAcompanhamento, fetchCidade } from "@/lib/acompanhamento.server";

afterEach(() => vi.unstubAllGlobals());

const dias = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toUTCString();

describe("Acompanhe o Seguro-Defeso", () => {
  it("tem os 217 municípios do Maranhão e acha a cidade sem acento", () => {
    expect(MUNICIPIOS_MA).toHaveLength(217);
    expect(findMunicipioMA("sao jose de ribamar")).toBe("São José de Ribamar");
    expect(findMunicipioMA("Raposa - MA")).toBe("Raposa");
    expect(findMunicipioMA("Fortaleza")).toBeNull();
  });

  it("não confunde cidades com nomes parecidos", () => {
    expect(mentionsCity("Pescadores de São Luís fazem entrevista", "São Luís")).toBe(true);
    expect(mentionsCity("Entrevista em São Luís Gonzaga do Maranhão", "São Luís Gonzaga do Maranhão")).toBe(true);
    expect(mentionsCity("Pescadores de Bacabal", "Bacabeira")).toBe(false);
  });

  it("todas as buscas pedem matéria recente", () => {
    for (const list of Object.values(TOPIC_QUERIES)) for (const q of list) expect(q).toMatch(/when:\d+d/);
    for (const q of cityQueries("Raposa")) expect(q).toMatch(/when:\d+d/);
  });

  it("datas oficiais da Portaria 75 e da Piracema batem com a planilha do MPA", () => {
    expect(REFERENCIAS.camarao?.[0]?.periodo).toBe("1º de janeiro a 31 de maio");
    expect(REFERENCIAS.camarao?.[0]?.ato).toContain("nº 75");
    expect(REFERENCIAS.piracema?.[0]?.periodo).toBe("1º de dezembro a 30 de março");
  });

  it("filtra notícia fora do assunto", () => {
    expect(matchesTopic("entrevistas", "MTE convoca pescadores para entrevista do seguro-defeso")).toBe(true);
    expect(matchesTopic("entrevistas", "Entrevista com o prefeito sobre obras")).toBe(false);
    expect(matchesTopic("camarao", "Começa o defeso do camarão no Maranhão")).toBe(true);
    expect(matchesTopic("piracema", "Piracema: pesca proibida nos rios")).toBe(true);
    expect(matchesTopic("normas", "Codefat aprova novo prazo do seguro-defeso")).toBe(true);
  });

  it("tira notícia velha e repetida, e põe a mais nova primeiro", () => {
    const base = { summary: "", source: "X", url: "u", category: "rios" as const };
    const now = Date.parse("2026-12-09T12:00:00Z");
    const list = cleanList(
      [
        { ...base, id: "1", title: "A", publishedAt: "2025-01-01T00:00:00Z" },
        { ...base, id: "2", title: "B", publishedAt: "2026-12-01T00:00:00Z" },
        { ...base, id: "3", title: "C", publishedAt: "2026-12-08T00:00:00Z" },
        { ...base, id: "4", title: "C", publishedAt: "2026-12-08T01:00:00Z", official: true },
      ],
      180,
      now,
    );
    expect(list.map((a) => a.id)).toEqual(["4", "2"]);
  });

  it("busca por cidade só mostra matéria que cita a cidade", async () => {
    const xml = `<rss><channel>
      <item><title>Pescadores de Raposa têm entrevista do seguro-defeso</title><link>https://a</link><pubDate>${dias(5)}</pubDate></item>
      <item><title>Entrevista do seguro-defeso em Tutóia</title><link>https://b</link><pubDate>${dias(5)}</pubDate></item>
    </channel></rss>`;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(xml)));
    const result = await fetchCidade("Raposa");
    expect(result.articles.map((a) => a.url)).toEqual(["https://a"]);
  });

  it("avisa quando a busca está fora do ar, sem inventar notícia", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    const result = await fetchAcompanhamento("entrevistas");
    expect(result.articles).toEqual([]);
    expect(result.unavailable).toBe(true);
  });

  it("Edital 8/2026 da Fundacentro: 24 municípios válidos do MA", () => {
    const edital = PUBLICACOES_OFICIAIS[0];
    expect(edital?.municipios).toHaveLength(24);
    for (const m of edital?.municipios ?? []) expect(MUNICIPIOS_MA).toContain(m);
    expect(publicacoesDaCidade("Icatu")).toHaveLength(1);
    expect(publicacoesDaCidade("Raposa")).toHaveLength(0);
  });

  it("mostra as cidades do MA citadas na notícia", () => {
    expect(cidadesCitadasMA("Fundacentro seleciona agentes em Icatu, Raposa e São Luís (MA)")).toEqual(["Icatu", "Raposa", "São Luís"]);
    expect(cidadesCitadasMA("Entrevista em São Luís Gonzaga do Maranhão")).toEqual(["São Luís Gonzaga do Maranhão"]);
    expect(cidadesCitadasMA("Pescadores de Raposa recebem orientação")).toEqual(["Raposa"]);
    expect(cidadesCitadasMA("Festa em Carolina do Sul")).toEqual([]);
  });

  it("aceita notícia oficial de edital da Fundacentro na aba de entrevistas", () => {
    expect(matchesTopic("entrevistas", "Fundacentro publica edital para agentes da pesca artesanal")).toBe(true);
    expect(matchesTopic("entrevistas", "MPA lança edital de cultura")).toBe(false);
  });

  it("deixa claro o ano: Edital 8/2026 não é a lista de entrevistas de 2027", () => {
    expect(PUBLICACOES_OFICIAIS[0]?.naoE).toContain("NÃO");
    expect(PUBLICACOES_OFICIAIS[0]?.naoE).toContain("2027");
    expect(PUBLICACOES_OFICIAIS[0]?.referencia).toContain("2026");
    expect(CICLO_ATUAL).toBe("2026/2027");
    // Ainda não saiu publicação oficial do ciclo 2026/2027.
    expect(cicloAtualPublicado()).toBeNull();
  });

  it("ciclo 2025/2026: 26 municípios do MA, com Raposa", () => {
    const ciclo = ciclosDaCidade("Raposa")[0];
    expect(ciclo?.ciclo).toBe("2025/2026");
    expect(ciclo?.municipiosMA).toHaveLength(26);
    for (const m of ciclo?.municipiosMA ?? []) expect(MUNICIPIOS_MA).toContain(m);
    expect(ciclosDaCidade("Alcântara")).toHaveLength(0);
  });
});

import { citySlug, findMunicipioBySlug } from "@/lib/acompanhamento";

describe("Endereço da página de cada cidade", () => {
  it("transforma nome em endereço e volta", () => {
    expect(citySlug("São José de Ribamar")).toBe("sao-jose-de-ribamar");
    expect(citySlug("Olho d'Água das Cunhãs")).toBe("olho-d-agua-das-cunhas");
    expect(findMunicipioBySlug("raposa")).toBe("Raposa");
    expect(findMunicipioBySlug("fortaleza")).toBeNull();
    for (const m of MUNICIPIOS_MA) expect(findMunicipioBySlug(citySlug(m))).toBe(m);
  });
});
