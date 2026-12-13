import { createReadStream } from "node:fs";
import { mkdir, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { randomBytes, timingSafeEqual, createHash } from "node:crypto";

import {
  EXTENSOES,
  extensaoDe,
  nomeDeArquivoSeguro,
  normalizarLink,
  tipoDoArquivo,
  validarEnvio,
  type Propaganda,
} from "./propaganda";

/** Pasta fora do contêiner (volume do Docker), para os arquivos sobreviverem a cada atualização. */
export function pastaMidia(): string {
  return process.env["MIDIA_DIR"] || path.resolve(process.cwd(), "midia");
}

function arquivoLista(): string {
  return path.join(pastaMidia(), "lista.json");
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export async function lerLista(): Promise<Propaganda[]> {
  try {
    const dados = JSON.parse(await readFile(arquivoLista(), "utf8")) as unknown;
    return Array.isArray(dados) ? (dados as Propaganda[]) : [];
  } catch {
    return [];
  }
}

async function gravarLista(lista: Propaganda[]): Promise<void> {
  await mkdir(pastaMidia(), { recursive: true });
  const temp = `${arquivoLista()}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(temp, JSON.stringify(lista, null, 2), "utf8");
  await rename(temp, arquivoLista());
}

/* ---------- senha do painel ---------- */

const tentativas = new Map<string, { erros: number; ate: number }>();
const MAX_ERROS = 8;
const BLOQUEIO_MS = 15 * 60 * 1000;

function ipDe(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

function igual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** Devolve uma resposta de erro, ou null quando a senha está certa. */
export function conferirSenha(request: Request): Response | null {
  const senhaCerta = process.env["ADMIN_SENHA"];
  if (!senhaCerta) {
    return json({ erro: "A senha do painel ainda não foi configurada no servidor (ADMIN_SENHA)." }, 503);
  }
  const ip = ipDe(request);
  const agora = Date.now();
  const reg = tentativas.get(ip);
  if (reg && reg.erros >= MAX_ERROS && reg.ate > agora) {
    return json({ erro: "Muitas tentativas erradas. Espere 15 minutos." }, 429);
  }
  const senha = request.headers.get("x-senha") ?? "";
  if (!senha || !igual(senha, senhaCerta)) {
    const erros = reg && reg.ate > agora ? reg.erros + 1 : 1;
    tentativas.set(ip, { erros, ate: agora + BLOQUEIO_MS });
    return json({ erro: "Senha errada." }, 401);
  }
  tentativas.delete(ip);
  return null;
}

/* ---------- API ---------- */

export async function listarResposta(request: Request): Promise<Response> {
  if (new URL(request.url).searchParams.has("verificar")) {
    return conferirSenha(request) ?? json({ ok: true });
  }
  return json({ itens: await lerLista() });
}

export async function enviarResposta(request: Request): Promise<Response> {
  const bloqueio = conferirSenha(request);
  if (bloqueio) return bloqueio;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ erro: "Não foi possível ler o envio. Tente de novo." }, 400);
  }

  const arquivo = form.get("arquivo");
  if (!arquivo || typeof arquivo === "string") return json({ erro: "Escolha um arquivo." }, 400);

  const lista = await lerLista();
  const problema = validarEnvio(arquivo.name, arquivo.size, lista);
  if (problema) return json({ erro: problema }, 400);

  const link = normalizarLink(String(form.get("link") ?? ""));
  if (link === null) return json({ erro: "O link não é válido. Exemplo: https://aquadastro.online" }, 400);

  const titulo = String(form.get("titulo") ?? "").trim().slice(0, 120);
  const tipo = tipoDoArquivo(arquivo.name)!;
  let ext = extensaoDe(arquivo.name);
  if (ext === "jpeg") ext = "jpg";

  const bytes = Buffer.from(await arquivo.arrayBuffer());
  if (!conteudoConfere(bytes, ext)) {
    return json({ erro: "O arquivo não parece ser uma imagem ou vídeo de verdade." }, 400);
  }

  const id = `${Date.now().toString(36)}-${randomBytes(5).toString("hex")}`;
  const nome = `${id}.${ext}`;
  await mkdir(pastaMidia(), { recursive: true });
  await writeFile(path.join(pastaMidia(), nome), bytes);

  const item: Propaganda = {
    id,
    tipo,
    arquivo: nome,
    titulo,
    link,
    criadoEm: new Date().toISOString(),
  };
  await gravarLista([item, ...lista]);
  return json({ item }, 201);
}

export async function apagarResposta(request: Request): Promise<Response> {
  const bloqueio = conferirSenha(request);
  if (bloqueio) return bloqueio;

  const id = new URL(request.url).searchParams.get("id") ?? "";
  const lista = await lerLista();
  const item = lista.find((p) => p.id === id);
  if (!item) return json({ erro: "Propaganda não encontrada." }, 404);

  await gravarLista(lista.filter((p) => p.id !== id));
  if (nomeDeArquivoSeguro(item.arquivo)) {
    await unlink(path.join(pastaMidia(), item.arquivo)).catch(() => undefined);
  }
  return json({ ok: true });
}

/** Confere o começo do arquivo (assinatura) para não aceitar coisa disfarçada. */
export function conteudoConfere(b: Buffer, ext: string): boolean {
  const ascii = (inicio: number, fim: number) => b.subarray(inicio, fim).toString("latin1");
  switch (ext) {
    case "jpg":
      return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    case "png":
      return b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "gif":
      return ascii(0, 4) === "GIF8";
    case "webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "mp4":
    case "mov":
      return ascii(4, 8) === "ftyp" || ascii(4, 8) === "moov" || ascii(4, 8) === "mdat" || ascii(4, 8) === "wide";
    case "webm":
      return b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3;
    default:
      return false;
  }
}

/* ---------- entrega dos arquivos (com "Range", para o vídeo andar no celular) ---------- */

export async function servirArquivo(request: Request, nome: string): Promise<Response> {
  if (!nomeDeArquivoSeguro(nome)) return new Response("Não encontrado", { status: 404 });
  const caminho = path.join(pastaMidia(), nome);
  let tamanho: number;
  try {
    const info = await stat(caminho);
    if (!info.isFile()) return new Response("Não encontrado", { status: 404 });
    tamanho = info.size;
  } catch {
    return new Response("Não encontrado", { status: 404 });
  }

  const mime = EXTENSOES[extensaoDe(nome)]?.mime ?? "application/octet-stream";
  const base = {
    "content-type": mime,
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=604800, immutable",
    "x-content-type-options": "nosniff",
  };

  const range = request.headers.get("range");
  const m = range ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
  if (m && (m[1] || m[2])) {
    let inicio: number;
    let fim: number;
    if (m[1]) {
      inicio = Number(m[1]);
      fim = m[2] ? Math.min(Number(m[2]), tamanho - 1) : tamanho - 1;
    } else {
      inicio = Math.max(0, tamanho - Number(m[2]));
      fim = tamanho - 1;
    }
    if (inicio > fim || inicio >= tamanho) {
      return new Response(null, { status: 416, headers: { ...base, "content-range": `bytes */${tamanho}` } });
    }
    const corpo = request.method === "HEAD" ? null : abrir(caminho, inicio, fim);
    return new Response(corpo, {
      status: 206,
      headers: { ...base, "content-length": String(fim - inicio + 1), "content-range": `bytes ${inicio}-${fim}/${tamanho}` },
    });
  }

  const corpo = request.method === "HEAD" ? null : abrir(caminho);
  return new Response(corpo, {
    status: 200,
    headers: { ...base, "content-length": String(tamanho) },
  });
}

function abrir(caminho: string, start?: number, end?: number): ReadableStream {
  const opcoes = start === undefined ? {} : { start, end };
  return Readable.toWeb(createReadStream(caminho, opcoes)) as ReadableStream;
}
