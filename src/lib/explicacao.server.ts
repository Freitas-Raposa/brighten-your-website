import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

import { conferirSenha, pastaMidia } from "./propaganda.server";
import { LIMITE_TEXTO, validarExplicacao, type Explicacao, type ExplicacaoEnvio } from "./explicacao";

/** Fica no mesmo volume das propagandas, para não se perder quando o site é atualizado. */
function arquivo(): string {
  return path.join(pastaMidia(), "explicacoes.json");
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export async function lerExplicacoes(): Promise<Explicacao[]> {
  try {
    const dados = JSON.parse(await readFile(arquivo(), "utf8")) as unknown;
    return Array.isArray(dados) ? (dados as Explicacao[]) : [];
  } catch {
    return [];
  }
}

async function gravar(lista: Explicacao[]): Promise<void> {
  await mkdir(pastaMidia(), { recursive: true });
  const temp = `${arquivo()}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(temp, JSON.stringify(lista, null, 2), "utf8");
  await rename(temp, arquivo());
}

const texto = (v: unknown, max = LIMITE_TEXTO + 1) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function listarExplicacoesResposta(): Promise<Response> {
  return json({ itens: await lerExplicacoes() });
}

/** Cria ou troca a explicação de uma notícia (uma explicação por notícia). */
export async function salvarExplicacaoResposta(request: Request): Promise<Response> {
  const bloqueio = conferirSenha(request);
  if (bloqueio) return bloqueio;

  let corpo: Record<string, unknown>;
  try {
    corpo = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ erro: "Não foi possível ler o envio. Tente de novo." }, 400);
  }

  const envio: ExplicacaoEnvio = {
    id: texto(corpo["id"], 40) || undefined,
    url: texto(corpo["url"], 2000),
    titulo: texto(corpo["titulo"], 300),
    oQueMuda: texto(corpo["oQueMuda"]),
    oQueNaoMuda: texto(corpo["oQueNaoMuda"]),
    oQueFazer: texto(corpo["oQueFazer"]),
    fonte: texto(corpo["fonte"]),
    dataFonte: texto(corpo["dataFonte"], 10),
    linkFonte: texto(corpo["linkFonte"], 2000),
  };
  const problema = validarExplicacao(envio);
  if (problema) return json({ erro: problema }, 400);

  const lista = await lerExplicacoes();
  const existente = lista.find((e) => (envio.id && e.id === envio.id) || e.url === envio.url);
  const item: Explicacao = {
    ...envio,
    id: existente?.id ?? `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}`,
    conferidoEm: new Date().toISOString(),
  };
  await gravar([item, ...lista.filter((e) => e.id !== item.id && e.url !== item.url)]);
  return json({ item }, existente ? 200 : 201);
}

export async function apagarExplicacaoResposta(request: Request): Promise<Response> {
  const bloqueio = conferirSenha(request);
  if (bloqueio) return bloqueio;
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const lista = await lerExplicacoes();
  if (!lista.some((e) => e.id === id)) return json({ erro: "Explicação não encontrada." }, 404);
  await gravar(lista.filter((e) => e.id !== id));
  return json({ ok: true });
}
