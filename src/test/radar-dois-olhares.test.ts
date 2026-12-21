import { describe, expect, it } from "vitest";
import { combinaComCategoria, escolherDestaque } from "@/lib/fishing-news";
import {
  classifyCategory,
  ehEstrangeiraSemBrasil,
  isFishingArticle,
} from "@/lib/fishing-news.server";

const noticia = (title: string, summary = "Matéria publicada por G1. Clique para ler.") => ({
  title,
  summary,
  source: "G1",
  sourceUrl: "https://g1.globo.com",
  official: false,
});

describe("Radar — correções de 21/12/2026", () => {
  it("tira notícia de tilápia do Vietnã (sem ligação com o Brasil)", () => {
    const a = noticia("Vietnã amplia exportação de tilápia e mira novos mercados");
    expect(isFishingArticle(a)).toBe(true);
    expect(ehEstrangeiraSemBrasil(a)).toBe(true);
    expect(ehEstrangeiraSemBrasil(noticia("Pesca de salmão no Chile cresce em 2026"))).toBe(true);
    expect(ehEstrangeiraSemBrasil(noticia("FAO divulga relatório mundial da pesca"))).toBe(true);
  });

  it("mantém notícia do Brasil, mesmo citando outro país", () => {
    expect(ehEstrangeiraSemBrasil(noticia("Tilápia do Vietnã ameaça criadores brasileiros"))).toBe(false);
    expect(ehEstrangeiraSemBrasil(noticia("Torneio internacional de pesca em Santarém, no Pará"))).toBe(false);
    expect(ehEstrangeiraSemBrasil(noticia("Defeso do camarão começa no Amazonas"))).toBe(false);
    expect(ehEstrangeiraSemBrasil({ ...noticia("Acordo com a China para pescado"), official: true })).toBe(false);
  });

  it("defeso do camarão no Amazonas entra no filtro Seguro-Defeso e RGP", () => {
    const titulo = "Período de defeso do camarão começa no Amazonas";
    const categoria = classifyCategory(titulo);
    expect(categoria).toBe("seguro_defeso");
    const art = { category: categoria, title: titulo, summary: "" };
    expect(combinaComCategoria(art, "seguro_defeso")).toBe(true);
    // Mesmo com outra etiqueta (ex.: Portarias), notícia de defeso aparece no filtro.
    expect(
      combinaComCategoria(
        { category: "legislacao", title: "Portaria define defeso do camarão no Amazonas", summary: "" },
        "seguro_defeso",
      ),
    ).toBe(true);
    expect(
      combinaComCategoria({ category: "esportiva", title: "Torneio de pesca em Caldas", summary: "" }, "seguro_defeso"),
    ).toBe(false);
  });

  it("o destaque do topo nunca é da categoria Brasil e Mundo", () => {
    expect(escolherDestaque([{ category: "mundo" }, { category: "maranhao" }])).toBe(1);
    expect(escolherDestaque([{ category: "mundo" }])).toBe(-1);
  });
});
