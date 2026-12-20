import { describe, expect, it } from "vitest";
import { ehSecaQueAfetaPesca, detectarReivindicacao, textoProprio } from "@/lib/fishing-news-temas";
import { RSS_FEEDS, applyOwnText, isFishingArticle, type FishingArticle } from "@/lib/fishing-news.server";

const padrao = "Matéria publicada por X. Clique para ler a cobertura completa na fonte original.";
const art = (title: string, source = "g1"): FishingArticle => ({
  id: title, title, summary: padrao, source, url: "https://fonte", publishedAt: "2026-12-19T12:00:00.000Z", category: "rios",
});

describe("Seca no Norte e Nordeste", () => {
  it("pega a matéria do Jornal Nacional sobre seca no Pará", () => {
    const a = art("Seca no Pará deixa toneladas de peixes mortos e faz rotas de navegação desaparecerem", "Jornal Nacional");
    expect(isFishingArticle(a)).toBe(true);
    const own = applyOwnText(a);
    expect(own.tema).toBe("seca");
    expect(own.title).toBe("Seca no Pará: peixes mortos e navegação prejudicada");
    expect(own.title).not.toBe(a.title);
    expect(own.url).toBe("https://fonte");
    expect(own.summary).toContain("Jornal Nacional");
  });
  it("pega rio secando e ribeirinhos isolados mesmo sem a palavra peixe", () => {
    expect(isFishingArticle(art("Vazante histórica do rio Solimões deixa comunidades ribeirinhas isoladas no Amazonas"))).toBe(true);
    expect(isFishingArticle(art("Estiagem: nível do rio Parnaíba em Teresina chega ao menor da história"))).toBe(true);
  });
  it("não pega seca de agricultura nem seca fora do Norte/Nordeste sem pesca", () => {
    expect(isFishingArticle(art("Seca no Ceará causa perda na safra de milho e feijão dos agricultores"))).toBe(false);
    expect(isFishingArticle(art("Seca em Goiás preocupa produtores de soja"))).toBe(false);
    expect(ehSecaQueAfetaPesca("Governo do Pará anuncia obras para o ano que vem")).toBe(false);
  });
  it("não confunde a palavra 'para' com o estado do Pará", () => {
    expect(ehSecaQueAfetaPesca("seca rio secando: dicas para economizar água em Goiás")).toBe(false);
  });
});

describe("Reclamação e manifestação de pescadores", () => {
  it("protesto de pescadores sobre Seguro-Defeso", () => {
    const own = applyOwnText(art("Pescadores fazem protesto em Fortaleza contra atraso no seguro-defeso"));
    expect(own.tema).toBe("reivindicacao");
    expect(own.title).toBe("Protesto de pescadores no Ceará: Seguro-Defeso");
  });
  it("colônia cobra o INSS", () => {
    const own = applyOwnText(art("Colônia de pescadores Z-10 cobra do INSS benefícios atrasados em Belém"));
    expect(own.tema).toBe("reivindicacao");
    expect(own.title).toContain("Entidades de pescadores do Pará");
  });
  it("reclamação sobre venda de peixe", () => {
    const own = applyOwnText(art("Pescadores de Parnaíba reclamam de atravessadores e preço do peixe"));
    expect(own.title).toBe("Pescadores do Piauí reclamam da venda do pescado");
  });
  it("manifestação sem pescador não entra", () => {
    expect(isFishingArticle(art("Motoristas de aplicativo fazem protesto em São Luís"))).toBe(false);
    expect(detectarReivindicacao("Professores fazem protesto contra atraso de salários")).toBeUndefined();
  });
  it("notícia comum de pesca continua com o título do jeito que está", () => {
    expect(textoProprio(art("Famílias cobram respostas sobre pescadores desaparecidos"))).toBeUndefined();
    expect(textoProprio(art("MTE libera pagamento do seguro-defeso"))).toBeUndefined();
  });
  it("tem as buscas novas, todas recentes", () => {
    const j = decodeURIComponent(RSS_FEEDS.join("\n").replace(/\+/g, " ")).toLowerCase();
    expect(j).toContain("mortandade de peixes");
    expect(j).toContain("rotas de navegação");
    expect(j).toContain("atravessador");
    expect(j).toContain("audiência pública");
    for (const f of RSS_FEEDS) expect(new URL(f).searchParams.get("q")).toMatch(/when:14d/);
  });
});
