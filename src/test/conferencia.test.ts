import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { aplicarArquivo, consultarArquivo, mudarItemArquivo, registrar } from "@/lib/arquivo.server";
import type { DadosArquivo } from "@/lib/arquivo";
import { avisosAtivos, EXPLICACOES_DOS_AVISOS } from "@/lib/avisos-radar";
import { assuntoSensivel, motivoParaSegurar } from "@/lib/conferencia";
import { validarExplicacao } from "@/lib/explicacao";
import type { FishingArticle } from "@/lib/fishing-news.server";

const em = "2026-12-26T12:00:00Z";
const segura = (title: string, official = false) =>
  motivoParaSegurar({ title, official, publishedAt: em });

describe("regra de conferência", () => {
  it("DEVE entrar: alerta oficial do MPA sobre o REAP", () => {
    expect(segura("MPA alerta pescadores de todo o país para prazo de entrega do REAP", true)).toBeNull();
    expect(segura("REAP: pescadores têm até 31 de dezembro para entregar relatórios", true)).toBeNull();
  });

  it.each([
    "Pescadores têm até 31 de dezembro para solicitar o Seguro-Defeso",
    "Pescadores têm até 31/12 para pedir o seguro defeso",
    "REAP: prazo para solicitar o Seguro‑Defeso vai até 31 de dezembro",
  ])("NÃO entra, nem de órgão oficial: %s", (t) => {
    expect(segura(t, true)).toMatch(/data fixa/);
    expect(segura(t)).toMatch(/data fixa/);
  });

  it.each([
    ["Prazo do RGP é prorrogado", true],
    ["MPA prorroga prazo do REAP", true],
    ["REAP: entrega vai até 15 de janeiro", true],
    ["Prazo do REAP termina dia 31", false],
    ["Entrevista de pescadores vai até sexta-feira", false],
  ] as const)("segura até conferir: %s", (t, oficial) => {
    expect(segura(t, oficial)).toBeTruthy();
  });

  it("segura título que é nome de arquivo", () => {
    expect(segura("Aviso defeso.png", true)).toMatch(/nome de arquivo/);
  });

  // Assuntos vistos no site em 26/12/2026 que precisam continuar entrando.
  it.each([
    "Defeso do caranguejo-uçá proíbe captura e venda até segunda-feira (28)",
    "Defeso do camarão-da-amazônia vai de 1º de janeiro a 30 de março",
    "Piracema fecha trechos dos rios Araguari, Paranaíba e Tijuco até fevereiro",
    "Betim proíbe banho, pesca e eventos na Vargem das Flores até 3 de janeiro",
    "Governo paga Seguro-Defeso a pescadores do Pará",
    "Mutirão atende pescadores com RGP suspenso",
  ])("continua entrando: %s", (t) => expect(segura(t)).toBeNull());

  it("selo de não confirmada só no assunto sensível", () => {
    expect(assuntoSensivel("Governo paga Seguro-Defeso a pescadores")).toBe(true);
    expect(assuntoSensivel("Nova portaria da pesca do pargo")).toBe(true);
    expect(assuntoSensivel("Defeso do caranguejo-uçá começa em dez estados")).toBe(false);
  });
});

const TUDO = { q: "", categoria: "todas", selo: "todas", pagina: 1 } as const;
let pasta = "";
const nota = (title: string, extra: Partial<FishingArticle> = {}): FishingArticle => ({
  id: title,
  title,
  summary: "",
  source: "Jornal",
  sourceUrl: "https://jornal.com.br",
  url: `https://l/${encodeURIComponent(title)}`,
  publishedAt: em,
  category: "seguro_defeso",
  official: false,
  ...extra,
});

describe("no site", () => {
  beforeEach(async () => {
    pasta = await mkdtemp(path.join(tmpdir(), "radar-"));
    process.env["MIDIA_DIR"] = pasta;
    process.env["ADMIN_SENHA"] = "teste";
  });

  it("segurada some da capa, do arquivo e da busca, e volta quando o Ed libera", async () => {
    const ruim = nota("Pescadores têm até 31 de dezembro para solicitar o Seguro-Defeso");
    expect(await aplicarArquivo([ruim])).toHaveLength(0);
    await registrar("capa", [ruim]);
    expect(await aplicarArquivo([ruim])).toHaveLength(0);
    expect((await consultarArquivo(TUDO)).total).toBe(0);
    const disco = JSON.parse(
      await readFile(path.join(pasta, "noticias-arquivo.json"), "utf8"),
    ) as DadosArquivo;
    const pedir = (acao: string, senha = "teste") =>
      mudarItemArquivo(
        new Request("http://x/api/arquivo", {
          method: "POST",
          headers: { "x-senha": senha },
          body: JSON.stringify({ id: disco.itens[0]?.id, acao }),
        }),
      );
    expect((await pedir("liberar", "errada")).status).toBe(401);
    expect((await pedir("liberar")).status).toBe(200);
    expect((await aplicarArquivo([ruim]))[0]?.naoConfirmada).toBe(true);
    await pedir("segurar");
    expect(await aplicarArquivo([ruim])).toHaveLength(0);
  });

  it("aviso do REAP entra como oficial, sai em 1º de janeiro e a explicação é válida", async () => {
    const avisos = avisosAtivos(Date.parse(em));
    await registrar("capa", avisos);
    const [a] = await aplicarArquivo(avisos);
    expect(a?.official).toBe(true);
    expect(a?.naoConfirmada).toBeUndefined();
    expect(avisosAtivos(Date.parse("2027-01-01T04:00:00Z"))).toHaveLength(0);
    for (const e of EXPLICACOES_DOS_AVISOS) {
      expect(validarExplicacao(e)).toBeNull();
      expect(e.url).toBe(a?.url);
    }
  });
});
