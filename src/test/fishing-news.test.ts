import { describe, expect, it } from "vitest";
import {
  AUTO_REFRESH_INTERVAL_MS,
  CATEGORY_ORDER,
  RECENT_NEWS_DAYS,
  fishingNewsQueryOptions,
  prioritizeArticles,
  splitRecentAndArchivedArticles,
} from "@/lib/fishing-news";
import {
  classifyCategory,
  parseRssXml,
  RSS_FEEDS,
  selectFreshArticles,
  type FishingArticle,
} from "@/lib/fishing-news.server";

describe("Radar da Pesca — atualização automática, Maranhão e portarias", () => {
  it("atualiza as notícias automaticamente a cada 5 minutos", () => {
    expect(AUTO_REFRESH_INTERVAL_MS).toBe(5 * 60 * 1000);
    expect(fishingNewsQueryOptions.refetchInterval).toBe(AUTO_REFRESH_INTERVAL_MS);
    expect(fishingNewsQueryOptions.refetchOnWindowFocus).toBe(true);
  });

  it("inclui fontes dedicadas para Maranhão, Seguro-Defeso/RGP, Congresso e Mundo", () => {
    const joined = RSS_FEEDS.join("\n").toLowerCase();
    expect(joined).toContain("maranh");
    expect(joined).toContain("raposa");
    expect(joined).toContain("seguro-defeso");
    expect(joined).toContain("rgp");
    expect(joined).toContain("senado");
    expect(joined).toContain("portaria");
    expect(joined).toContain("mundial");
    expect(joined).toContain("entrevista");
    expect(joined).toContain("piscicultura");
    expect(CATEGORY_ORDER.slice(0, 5)).toEqual([
      "todas",
      "entrevistas",
      "maranhao",
      "seguro_defeso",
      "piscicultura",
    ]);
  });

  it("no mesmo dia, coloca notícias do Maranhão em destaque antes dos outros estados", () => {
    const ordered = prioritizeArticles([
      { id: "1", category: "esportiva", publishedAt: "2026-11-25T14:00:00.000Z" },
      { id: "2", category: "maranhao", publishedAt: "2026-11-25T10:00:00.000Z" },
      { id: "3", category: "congresso", publishedAt: "2026-11-25T15:00:00.000Z" },
      { id: "4", category: "maranhao", publishedAt: "2026-11-25T13:00:00.000Z" },
    ]);
    expect(ordered.map((a) => a.id)).toEqual(["4", "2", "3", "1"]);
  });

  it("classifica Maranhão, Congresso, Seguro-Defeso/RGP e Mundo corretamente", () => {
    expect(classifyCategory("Pescadores de Raposa recebem orientação sobre defeso")).toBe("maranhao");
    expect(classifyCategory("Pesca artesanal no Maranhão bate recorde")).toBe("maranhao");
    expect(classifyCategory("Projeto de lei na Câmara dos Deputados amplia apoio à pesca")).toBe("congresso");
    expect(classifyCategory("Como pedir reativação da carteira de pescador RGP no PesqBrasil")).toBe("seguro_defeso");
    expect(classifyCategory("Ministério da Pesca publica nova portaria sobre defeso")).toBe("legislacao");
    expect(classifyCategory("Relatório da FAO analisa pesca mundial")).toBe("mundo");
  });

  it("separa notícias dos últimos 3 dias na capa e envia as mais antigas para o arquivo", () => {
    expect(RECENT_NEWS_DAYS).toBe(3);
    const now = new Date("2026-11-25T12:00:00.000Z").getTime();
    const { recent, archived } = splitRecentAndArchivedArticles(
      [
        { id: "hoje", publishedAt: "2026-11-25T10:00:00.000Z" },
        { id: "dois-dias", publishedAt: "2026-11-23T12:00:00.000Z" },
        { id: "quatro-dias", publishedAt: "2026-11-21T11:00:00.000Z" },
      ],
      now,
    );
    expect(recent.map((a) => a.id)).toEqual(["hoje", "dois-dias"]);
    expect(archived.map((a) => a.id)).toEqual(["quatro-dias"]);
  });

  it("notícia velha de entrevista NÃO passa na frente de notícia nova", () => {
    const ordered = prioritizeArticles([
      { id: "entrevista-junho", category: "entrevistas", publishedAt: "2026-06-30T12:00:00.000Z" },
      { id: "maranhao-ontem", category: "maranhao", publishedAt: "2026-12-08T12:00:00.000Z" },
      { id: "mundo-hoje", category: "mundo", publishedAt: "2026-12-09T12:00:00.000Z" },
    ]);
    expect(ordered.map((a) => a.id)).toEqual(["mundo-hoje", "maranhao-ontem", "entrevista-junho"]);
  });

  it("todas as buscas do Google Notícias pedem só matérias recentes", () => {
    for (const feed of RSS_FEEDS) {
      expect(new URL(feed).searchParams.get("q")).toMatch(/when:\d+d/);
    }
    expect(RSS_FEEDS.some((feed) => feed.includes("gov.br"))).toBe(true);
  });

  it("descarta matérias velhas e ordena por data antes de cortar a lista", () => {
    const now = new Date("2026-12-09T12:00:00.000Z").getTime();
    const base = { summary: "", source: "X", url: "https://x", category: "rios" as const };
    const items: FishingArticle[] = [
      { ...base, id: "a", title: "Prazo da entrevista encerra em 30 de junho", publishedAt: "2026-06-30T12:00:00.000Z" },
      { ...base, id: "b", title: "Defeso do camarão começa", publishedAt: "2026-12-01T12:00:00.000Z" },
      { ...base, id: "c", title: "Pescadores recebem parcelas", publishedAt: "2026-12-08T12:00:00.000Z" },
      { ...base, id: "d", title: "Pescadores recebem parcelas", publishedAt: "2026-12-08T13:00:00.000Z", official: true },
    ];
    const fresh = selectFreshArticles(items, now);
    expect(fresh.map((a) => a.id)).toEqual(["d", "b"]);
  });

  it("não aceita matéria sem data e marca fonte oficial", () => {
    const xml = `<rss><channel>
      <item><title>Sem data - Blog</title><link>https://a</link><source url="https://blog.com">Blog</source></item>
      <item><title>MTE paga seguro-defeso - Agência Gov</title><link>https://b</link><pubDate>Tue, 08 Dec 2026 12:00:00 GMT</pubDate><source url="https://agenciagov.ebc.com.br">Agência Gov</source></item>
    </channel></rss>`;
    const parsed = parseRssXml(xml);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]?.official).toBe(true);
    expect(parsed[0]?.title).toBe("MTE paga seguro-defeso");
  });

  it("não confunde palavras parecidas na classificação", () => {
    expect(classifyCategory("Feira de março reúne artesãos")).toBe("rios");
    expect(classifyCategory("Leilão de barcos apreendidos")).not.toBe("legislacao");
    expect(classifyCategory("Prefeitura faz fiscalização de feira")).toBe("legislacao");
    expect(classifyCategory("Pesca no mar aberto")).toBe("mar");
  });
});

import { isFishingArticle } from "@/lib/fishing-news.server";

describe("Só notícia de pesca", () => {
  const padrao = "Matéria publicada por X. Clique para ler a cobertura completa na fonte original.";
  it("tira assunto que não é pesca", () => {
    expect(isFishingArticle({ title: "Covid-19 já responde por 58% das mortes por síndromes respiratórias no País", summary: padrao })).toBe(false);
    expect(isFishingArticle({ title: "Governo confirma mais 31 atrações musicais para a posse de Lula", summary: padrao })).toBe(false);
    expect(isFishingArticle({ title: "Seguro-desemprego: entenda parcelas, regras e consulta oficial", summary: padrao })).toBe(false);
  });
  it("mantém notícia de pesca", () => {
    expect(isFishingArticle({ title: "Camarão faz do Ceará o 3º maior produtor de pescado do país", summary: padrao })).toBe(true);
    expect(isFishingArticle({ title: "Robalo de mais de 26 kg fisgado em Linhares", summary: padrao })).toBe(true);
    expect(isFishingArticle({ title: "Murilo Galdino pode ser anunciado ministro da Pesca", summary: padrao })).toBe(true);
    expect(isFishingArticle({ title: "Famílias cobram respostas sobre pescadores desaparecidos", summary: padrao })).toBe(true);
  });
});
