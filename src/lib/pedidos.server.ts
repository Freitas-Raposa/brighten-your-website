/**
 * Guarda pedidos de aviso (Tarefa 29) e de orçamento (Tarefa 31) em arquivos JSON
 * numa subpasta do volume de mídia (não é servida pelo /midia, que só entrega imagem/vídeo).
 */
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { conferirSenha, pastaMidia } from "./propaganda.server";
import {
  TEXTO_AUTORIZACAO,
  validarAlerta,
  validarOrcamento,
  type Alerta,
  type Orcamento,
} from "./pedidos";

const pasta = () => path.join(pastaMidia(), "privado");

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

async function ler<T>(nome: string): Promise<T[]> {
  try {
    const dados = JSON.parse(await readFile(path.join(pasta(), nome), "utf8")) as unknown;
    return Array.isArray(dados) ? (dados as T[]) : [];
  } catch {
    return [];
  }
}

let fila: Promise<unknown> = Promise.resolve();
/** Uma gravação por vez, para dois pedidos ao mesmo tempo não se apagarem. */
function emFila<T>(fn: () => Promise<T>): Promise<T> {
  const p = fila.then(fn, fn);
  fila = p.catch(() => undefined);
  return p;
}

async function gravar(nome: string, lista: unknown[]): Promise<void> {
  await mkdir(pasta(), { recursive: true });
  const destino = path.join(pasta(), nome);
  const temp = `${destino}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(temp, JSON.stringify(lista, null, 2), "utf8");
  await rename(temp, destino);
}

/* ---------- limite simples de envios por IP ---------- */
const envios = new Map<string, number[]>();
function excedeuLimite(request: Request): boolean {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";
  const agora = Date.now();
  const lista = (envios.get(ip) ?? []).filter((t) => agora - t < 60 * 60 * 1000);
  if (lista.length >= 10) return true;
  lista.push(agora);
  envios.set(ip, lista);
  return false;
}

async function lerCorpo(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const v = (await request.json()) as unknown;
    return v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const novoId = () => `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}`;

/* ---------- Tarefa 29: avisos ---------- */

export async function inscreverAlerta(request: Request): Promise<Response> {
  const dados = await lerCorpo(request);
  if (!dados) return json({ erro: "Não foi possível ler o pedido." }, 400);
  if (dados["site"]) return json({ ok: true }); // campo-isca: robô
  if (excedeuLimite(request))
    return json({ erro: "Muitos pedidos seguidos. Tente mais tarde." }, 429);
  const r = validarAlerta(dados);
  if (!r.ok) return json({ erro: r.erro }, 400);
  const item: Alerta = {
    ...r.valor,
    id: novoId(),
    token: randomBytes(16).toString("hex"),
    autorizadoEm: new Date().toISOString(),
    textoAutorizacao: TEXTO_AUTORIZACAO,
  };
  await emFila(async () => {
    const lista = await ler<Alerta>("alertas.json");
    // mesmo contato e mesma cidade: troca o pedido antigo pelo novo
    const resto = lista.filter(
      (a) =>
        a.canceladoEm ||
        !(a.contato === item.contato && a.cidade.toLowerCase() === item.cidade.toLowerCase()),
    );
    await gravar("alertas.json", [item, ...resto]);
  });
  return json({ ok: true, token: item.token }, 201);
}

export async function cancelarAlerta(request: Request): Promise<Response> {
  const dados = await lerCorpo(request);
  const token = String(dados?.["token"] ?? "");
  if (!/^[a-f0-9]{32}$/.test(token)) return json({ erro: "Link de cancelamento inválido." }, 400);
  const achou = await emFila(async () => {
    const lista = await ler<Alerta>("alertas.json");
    const item = lista.find((a) => a.token === token);
    if (!item) return false;
    if (!item.canceladoEm) {
      item.canceladoEm = new Date().toISOString();
      // apaga o contato: quem cancelou não fica com dado guardado
      item.contato = "";
      item.nome = "";
      await gravar("alertas.json", lista);
    }
    return true;
  });
  return achou ? json({ ok: true }) : json({ erro: "Este aviso já não existe." }, 404);
}

/* ---------- Tarefa 31: pedidos de orçamento ---------- */

export async function pedirOrcamento(request: Request): Promise<Response> {
  const dados = await lerCorpo(request);
  if (!dados) return json({ erro: "Não foi possível ler o pedido." }, 400);
  if (dados["site"]) return json({ ok: true });
  if (excedeuLimite(request))
    return json({ erro: "Muitos pedidos seguidos. Tente mais tarde." }, 429);
  const r = validarOrcamento(dados);
  if (!r.ok) return json({ erro: r.erro }, 400);
  const item: Orcamento = { ...r.valor, id: novoId(), criadoEm: new Date().toISOString() };
  await emFila(async () =>
    gravar("orcamentos.json", [item, ...(await ler<Orcamento>("orcamentos.json"))]),
  );
  return json({ ok: true }, 201);
}

/* ---------- painel (com a mesma senha do /admin) ---------- */

export async function listarPedidos(request: Request): Promise<Response> {
  const bloqueio = conferirSenha(request);
  if (bloqueio) return bloqueio;
  const alertas = (await ler<Alerta>("alertas.json")).filter((a) => !a.canceladoEm);
  return json({ alertas, orcamentos: await ler<Orcamento>("orcamentos.json") });
}
