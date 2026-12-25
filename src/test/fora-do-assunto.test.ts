import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { consultarArquivo } from "@/lib/arquivo.server";
import { ehDeFora } from "@/lib/fishing-news.server";

// Títulos reais vistos no arquivo em 25/12/2026: [título, fonte, site]
const FORA: [string, string, string][] = [
  [
    "Previsão do tempo hoje para Piracema (MG): Dia de sol com névoa fraca",
    "G1",
    "https://g1.globo.com",
  ],
  ["Diário Oficial Eletrônico", "Prefeitura Municipal de Piracema", "https://piracema.mg.gov.br"],
  [
    "Oficio Executivo Nº 382/2026 ao Projeto de Lei",
    "Câmara Municipal de Piracema",
    "https://www.piracema.mg.leg.br",
  ],
  ["Câmara Municipal de Pescador", "Câmara Municipal de Pescador", "https://x.mg.leg.br"],
  ["Prefeitura Municipal de Pescador", "Prefeitura de Pescador", "https://pescador.mg.gov.br"],
  [
    "Da linha de frente na defesa dos mares ao pilar de apoio aos pescadores.",
    "Vietnam.vn",
    "https://www.vietnam.vn",
  ],
  [
    "Santa Catarina: Ministro da Economia quer equipar antiga unidade de gelo",
    "Balai Cabo Verde",
    "https://www.balai.cv",
  ],
  [
    "As Baleares prevê que a sua frota de arrasto alcance 140 dias de pesca",
    "Demócrata",
    "https://www.democrata.es",
  ],
  [
    "Quénia Trabalha para Travar a Pesca Ilegal",
    "Africa Defense Forum",
    "https://adf-magazine.com",
  ],
  [
    "Apoios combustíveis Pesca: Governo vai publicar portaria ainda este mês",
    "RTP Açores",
    "https://acores.rtp.pt",
  ],
  [
    "O que a COP31 significa para os oceanos de Kerala e para os pescadores locais",
    "bra1.com.br",
    "https://bra1.com.br",
  ],
  [
    "Uma tartaruga marinha foi resgatada em uma rede de pesca",
    "Instagram",
    "https://www.instagram.com",
  ],
];
const FICA: [string, string, string][] = [
  [
    "BM reforça fiscalização em rios e barragens durante o defeso da Piracema",
    "Portal Gazeta",
    "https://portalgazeta.com",
  ],
  [
    "Prefeitura de Cristino Castro reforça proibição da pesca durante período da Piracema",
    "Portal R10",
    "https://www.portalr10.com",
  ],
  [
    "Período da Piracema segue até março e pescadores devem respeitar",
    "Prefeitura Municipal de Lagoa do Barro do Piauí",
    "https://lagoadobarro.pi.gov.br",
  ],
  [
    "Pescador captura mandi-amarelo com mais de 3 kg em rio do interior de MG",
    "G1",
    "https://g1.globo.com",
  ],
  [
    "Tilápia do Vietnã já equivale a 12,5% da produção brasileira de filé",
    "Rádio Itatiaia",
    "https://www.itatiaia.com.br",
  ],
  [
    "Rampa de acesso ao rio Madeira será reformada em Porto Velho",
    "Mais RO",
    "https://maisro.com.br",
  ],
  [
    "Brasil: pescadores de Careiro da Várzea recebem 106 kits",
    "Prensa Mercosur",
    "https://prensamercosur.org",
  ],
  [
    "Câmara aprova direitos para mulheres da pesca artesanal",
    "Portal da Câmara dos Deputados",
    "https://www.camara.leg.br",
  ],
  [
    "Defeso do caranguejo-uçá começa em dez estados",
    "Agência Brasil",
    "https://agenciabrasil.ebc.com.br",
  ],
  [
    "Declínio da pesca ornamental expõe disputa pelos igarapés do rio Negro",
    "Mongabay Brasil",
    "https://brasil.mongabay.com",
  ],
];
const nota = ([title, source, sourceUrl]: [string, string, string]) => ({
  title,
  source,
  sourceUrl,
  summary: "",
  official: /\.(gov|leg)\.br$/.test(sourceUrl),
});

describe("filtro de assunto", () => {
  it.each(FORA)("fora: %s", (...n) => expect(ehDeFora(nota(n))).toBe(true));
  it.each(FICA)("fica: %s", (...n) => expect(ehDeFora(nota(n))).toBe(false));

  it("oculta as que já estavam guardadas e mantém as boas", async () => {
    const pasta = await mkdtemp(path.join(tmpdir(), "radar-"));
    process.env["MIDIA_DIR"] = pasta;
    const quando = new Date().toISOString();
    const itens = [...FORA, ...FICA].map((n, i) => ({
      id: String(i),
      titulo: n[0],
      fonte: n[1],
      fonteUrl: n[2],
      link: `https://l/${i}`,
      publicadoEm: quando,
      guardadaEm: quando,
      secoes: [],
      categoria: "rios",
      oficial: false,
    }));
    await writeFile(
      path.join(pasta, "noticias-arquivo.json"),
      JSON.stringify({ versao: 1, itens, sites: {}, ultimaLimpeza: quando }),
    );
    const r = await consultarArquivo({ q: "", categoria: "todas", selo: "todas", pagina: 1 });
    expect(r.total).toBe(FICA.length);
  });
});
