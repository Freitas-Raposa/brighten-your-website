import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { limparAntigas, normalizarBusca, type DadosArquivo, type ItemArquivo } from "@/lib/arquivo";
import {
  aplicarArquivo,
  conferirSites,
  consultarArquivo,
  mudarItemArquivo,
  registrar,
} from "@/lib/arquivo.server";
import { isOfficialSource } from "@/lib/fishing-news";
import { applyOwnText, type FishingArticle } from "@/lib/fishing-news.server";
import { detectarReivindicacao } from "@/lib/fishing-news-temas";

const TUDO = { q: "", categoria: "todas", selo: "todas", pagina: 1 } as const;
let pasta = "";
const arquivo = () => path.join(pasta, "noticias-arquivo.json");
const noDisco = async () => JSON.parse(await readFile(arquivo(), "utf8")) as DadosArquivo;

const noticia = (n: string, extra: Partial<FishingArticle> = {}): FishingArticle => ({
  id: n,
  title: n,
  summary: "",
  source: "Jornal Teste",
  sourceUrl: "https://jornalteste.com.br",
  url: `https://news.google.com/${encodeURIComponent(n)}`,
  publishedAt: new Date().toISOString(),
  category: "seguro_defeso",
  official: false,
  ...extra,
});

beforeEach(async () => {
  pasta = await mkdtemp(path.join(tmpdir(), "radar-"));
  process.env["MIDIA_DIR"] = pasta;
});

describe("arquivo de notícias", () => {
  it("guarda sem repetir por link nem por título, e marca a saída", async () => {
    await registrar("capa", [noticia("A"), noticia("B")]);
    await registrar("capa", [noticia("A"), noticia("B", { url: "https://outro.link/b" })]);
    expect((await noDisco()).itens).toHaveLength(2);
    await registrar("capa", [noticia("A")]);
    const b = (await noDisco()).itens.find((i) => i.titulo === "B");
    expect(b?.saiuEm).toBeTruthy();
    expect((await consultarArquivo(TUDO)).total).toBe(2);
    await registrar("capa", [noticia("A"), noticia("B")]);
    expect((await noDisco()).itens.find((i) => i.titulo === "B")?.saiuEm).toBeUndefined();
  });

  it("só dá saída quando some de todas as listas, e nunca numa busca incompleta", async () => {
    await registrar("capa", [noticia("A")]);
    await registrar("portarias", [noticia("A")]);
    await registrar("capa", []);
    expect((await noDisco()).itens[0]?.saiuEm).toBeUndefined();
    await registrar("portarias", [], { marcarSaida: false });
    expect((await noDisco()).itens[0]?.saiuEm).toBeUndefined();
    await registrar("portarias", []);
    expect((await noDisco()).itens[0]?.saiuEm).toBeTruthy();
  });

  it("acha pela palavra do título da fonte mesmo quando o Radar usa título próprio", async () => {
    const a = applyOwnText(
      noticia(
        "Guerra do defeso: pescadores artesanais fazem protesto contra a MP 1.323 e a Portaria 10/2026",
      ),
    );
    await registrar("capa", [a]);
    for (const q of ["protesto", "MP 1.323", "mp 1323", "portaria 10/2026"]) {
      expect((await consultarArquivo({ ...TUDO, q })).total, q).toBe(1);
    }
    expect((await consultarArquivo({ ...TUDO, q: "tilápia" })).total).toBe(0);
    expect(normalizarBusca("São João 1.323")).toBe("sao joao 1323");
  });

  it("título próprio igual de duas matérias diferentes não junta as duas", async () => {
    const x = applyOwnText(noticia("Pescadores fazem protesto no Pará contra corte do RGP"));
    const y = applyOwnText(noticia("Em Belém, pescadores realizam ato por causa do RGP"));
    await registrar("capa", [x, y]);
    expect((await noDisco()).itens).toHaveLength(2);
  });

  it("marca não confirmada só depois de 3 falhas, e tira quando o site volta", async () => {
    await registrar("capa", [noticia("A")]);
    const falha = async () => false;
    await conferirSites(falha);
    await conferirSites(falha);
    expect((await consultarArquivo(TUDO)).itens[0]?.selo).toBe("em_conferencia");
    await conferirSites(falha);
    expect((await consultarArquivo({ ...TUDO, selo: "nao_confirmada" })).total).toBe(1);
    expect((await aplicarArquivo([noticia("A")]))[0]?.naoConfirmada).toBe(true);
  });

  it("oficial é pelo domínio, não pelo nome, e dúvida nunca aparece como oficial", async () => {
    expect(isOfficialSource("https://inssnoticias.com.br", "INSS Notícias")).toBe(false);
    expect(isOfficialSource("https://www.gov.br/mpa", "MPA")).toBe(true);
    expect(isOfficialSource("https://gov.br.golpe.com", "gov.br")).toBe(false);
    const o = noticia("O", { sourceUrl: "https://www.gov.br", source: "MPA", official: true });
    await registrar("capa", [o]);
    expect((await consultarArquivo(TUDO)).itens[0]?.selo).toBe("oficial");
    for (let i = 0; i < 3; i++) await conferirSites(async () => false);
    expect((await consultarArquivo(TUDO)).itens[0]?.selo).toBe("nao_confirmada");
    expect((await aplicarArquivo([o]))[0]?.official).toBe(false);
  });

  it("limpa comum com mais de 6 meses e nunca a oficial", () => {
    const item = (id: string, guardadaEm: string, oficial = false, secoes: string[] = []) =>
      ({ id, guardadaEm, oficial, secoes }) as unknown as ItemArquivo;
    const sobra = limparAntigas(
      [
        item("velha", "2026-06-01T00:00:00Z"),
        item("nova", "2026-08-01T00:00:00Z"),
        item("oficial", "2020-01-01T00:00:00Z", true),
        item("no-ar", "2026-01-01T00:00:00Z", false, ["capa"]),
      ],
      new Date("2026-12-25T12:00:00Z"),
    );
    expect(sobra.map((i) => i.id)).toEqual(["nova", "oficial", "no-ar"]);
  });

  it("ocultar tira do site e pede senha", async () => {
    process.env["ADMIN_SENHA"] = "teste";
    await registrar("capa", [noticia("A")]);
    const id = (await noDisco()).itens[0]?.id;
    const pedir = (senha: string) =>
      mudarItemArquivo(
        new Request("http://x/api/arquivo", {
          method: "POST",
          headers: { "x-senha": senha },
          body: JSON.stringify({ id, acao: "ocultar" }),
        }),
      );
    expect((await pedir("errada")).status).toBe(401);
    expect((await pedir("teste")).status).toBe(200);
    expect((await consultarArquivo(TUDO)).total).toBe(0);
    expect(await aplicarArquivo([noticia("A")])).toHaveLength(0);
  });

  it("arquivo estragado não é apagado: volta para a cópia do dia", async () => {
    await registrar("capa", [noticia("A")]);
    const bom = await readFile(arquivo(), "utf8");
    const outra = await mkdtemp(path.join(tmpdir(), "radar-"));
    await writeFile(path.join(outra, "noticias-arquivo.json"), "{quebrado");
    await writeFile(path.join(outra, "noticias-arquivo.json.bak"), bom);
    process.env["MIDIA_DIR"] = outra;
    expect((await consultarArquivo(TUDO)).total).toBe(1);
  });

  it("não afirma protesto que foi cancelado nem confunde bloqueio de benefício", () => {
    expect(detectarReivindicacao("Protesto de pescadores é cancelado no Pará")).toBeUndefined();
    expect(
      detectarReivindicacao("INSS anuncia bloqueio de benefício de pescadores"),
    ).toBeUndefined();
  });
});
