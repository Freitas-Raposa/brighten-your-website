import { afterEach, describe, expect, it, vi } from "vitest";
import { eLeiDaPesca, consultasLeis, camaraBuscaUrl } from "@/lib/leis";
import { fetchLeisPesca } from "@/lib/leis.server";

const rss = (itens: { t: string; d: string; url: string; src: string }[]) =>
  `<rss><channel>${itens
    .map(
      (i) =>
        `<item><title>${i.t} - ${i.src}</title><link>https://x/${encodeURIComponent(i.t)}</link><pubDate>${i.d}</pubDate><source url="${i.url}">${i.src}</source></item>`,
    )
    .join("")}</channel></rss>`;

afterEach(() => vi.restoreAllMocks());

describe("Leis da pesca", () => {
  it("reconhece notícia de lei sobre pesca", () => {
    expect(eLeiDaPesca("Comissão aprova projeto de lei que amplia seguro-defeso para pescador")).toBe(true);
    expect(eLeiDaPesca("Câmara aprova reforma tributária")).toBe(false);
    expect(eLeiDaPesca("Pescadores fazem festa em Raposa")).toBe(false);
  });

  it("busca só em sites oficiais", () => {
    for (const q of [...consultasLeis(), ...consultasLeis("aposentadoria")]) expect(q).toMatch(/site:/);
    expect(camaraBuscaUrl("seguro defeso")).toContain("q=seguro%20defeso");
  });

  it("mostra só as 3 mais novas, oficiais e sobre lei", async () => {
    const hoje = Date.now();
    const dia = (n: number) => new Date(hoje - n * 86400000).toUTCString();
    const xml = rss([
      { t: "Comissão aprova projeto que amplia seguro-defeso do pescador", d: dia(1), url: "https://www.camara.leg.br", src: "Câmara dos Deputados" },
      { t: "Senado aprova lei da pesca artesanal", d: dia(5), url: "https://www12.senado.leg.br", src: "Agência Senado" },
      { t: "Projeto de lei garante aposentadoria a pescadora", d: dia(9), url: "https://www.camara.leg.br", src: "Câmara dos Deputados" },
      { t: "Deputado propõe lei sobre aquicultura", d: dia(20), url: "https://www.camara.leg.br", src: "Câmara dos Deputados" },
      { t: "Projeto de lei sobre pesca é criticado", d: dia(0), url: "https://blog.exemplo.com", src: "Blog" },
    ]);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(xml));
    const r = await fetchLeisPesca();
    expect(r.articles.map((a) => a.title)).toEqual([
      "Comissão aprova projeto que amplia seguro-defeso do pescador",
      "Senado aprova lei da pesca artesanal",
      "Projeto de lei garante aposentadoria a pescadora",
    ]);
  });

  it("na busca só traz o que fala do termo", async () => {
    const xml = rss([
      { t: "Projeto de lei garante aposentadoria a pescadora", d: new Date().toUTCString(), url: "https://www.camara.leg.br", src: "Câmara dos Deputados" },
      { t: "Senado aprova lei da pesca artesanal", d: new Date().toUTCString(), url: "https://www12.senado.leg.br", src: "Agência Senado" },
    ]);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(xml));
    const r = await fetchLeisPesca("aposentadoria");
    expect(r.articles).toHaveLength(1);
    const vazio = await fetchLeisPesca("lagosta");
    expect(vazio.articles).toHaveLength(0);
  });
});
