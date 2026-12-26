/**
 * Guarda as notícias num arquivo JSON dentro do volume do Docker (o mesmo das propagandas),
 * para nada se perder quando o site é atualizado. O /midia não entrega arquivo JSON.
 */
import { copyFile, mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { lookup } from "node:dns/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { conferirSenha, pastaMidia } from "./propaganda.server";
import { isOfficialSource } from "./fishing-news";
import { assuntoSensivel, motivoParaSegurar } from "./conferencia";
import { ehDeFora, type FishingArticle } from "./fishing-news.server";
import {
  DIAS_ENTRE_LIMPEZAS,
  FALHAS_PARA_MARCAR,
  chaveTitulo,
  filtrarArquivo,
  limparAntigas,
  motivoSegurada,
  seloDoItem,
  siteDaFonte,
  type DadosArquivo,
  type FiltroArquivo,
  type ItemArquivo,
  type PaginaArquivo,
} from "./arquivo";

const DIA_MS = 24 * 60 * 60 * 1000;
/** Aumente este número quando mudar o filtro, para ele passar de novo nas guardadas. */
const FILTRO_ATUAL = 1;
const caminho = () => path.join(pastaMidia(), "noticias-arquivo.json");

let memoria: { caminho: string; dados: DadosArquivo; indice: Indice } | null = null;
let fila: Promise<unknown> = Promise.resolve();

/** Uma mudança por vez, para duas visitas ao mesmo tempo não se atrapalharem. */
function emFila<T>(fn: () => Promise<T>): Promise<T> {
  const p = fila.then(fn, fn);
  fila = p.catch(() => undefined);
  return p;
}

async function lerArquivo(local: string): Promise<DadosArquivo | null> {
  let texto: string;
  try {
    texto = await readFile(local, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
  const dados = JSON.parse(texto) as DadosArquivo;
  if (!Array.isArray(dados.itens)) throw new Error("Arquivo de notícias em formato inválido.");
  return { ...dados, sites: dados.sites ?? {} };
}

async function carregar(): Promise<DadosArquivo> {
  const local = caminho();
  if (memoria?.caminho === local) return memoria.dados;
  let dados: DadosArquivo | null = null;
  try {
    dados = await lerArquivo(local);
  } catch (e) {
    if (!(e instanceof SyntaxError) && (e as NodeJS.ErrnoException).code) throw e;
    // Estragado: guarda o original de lado e volta para a última cópia boa.
    console.error("[arquivo] arquivo de notícias estragado, usando a cópia", e);
    await rename(local, `${local}.estragado-${Date.now()}`);
    dados = await lerArquivo(`${local}.bak`).catch(() => null);
  }
  dados ??= { versao: 1, itens: [], sites: {}, ultimaLimpeza: new Date().toISOString() };
  // Passa o filtro novo uma vez só: oculta (não apaga), e o painel pode mostrar de novo.
  if ((dados.filtro ?? 0) < FILTRO_ATUAL) {
    for (const i of dados.itens) {
      const fora = ehDeFora({
        title: i.tituloOriginal ?? i.titulo,
        summary: "",
        source: i.fonte,
        sourceUrl: i.fonteUrl,
        official: i.oficial,
      });
      if (fora) i.oculta = true;
    }
    dados.filtro = FILTRO_ATUAL;
  }
  memoria = { caminho: local, dados, indice: indices(dados.itens) };
  return dados;
}

async function gravar(dados: DadosArquivo): Promise<void> {
  const local = caminho();
  await mkdir(pastaMidia(), { recursive: true });
  const temp = `${local}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(temp, JSON.stringify(dados), "utf8");
  await rename(temp, local);
  // Uma cópia de segurança por dia.
  const bak = await stat(`${local}.bak`).catch(() => null);
  if (!bak || Date.now() - bak.mtimeMs > DIA_MS) await copyFile(local, `${local}.bak`);
}

type Indice = ReturnType<typeof indices>;

/** Procura rápida por link e por título, montada uma vez e mantida na memória. */
function indices(itens: ItemArquivo[]) {
  const porLink = new Map<string, ItemArquivo>();
  const porTitulo = new Map<string, ItemArquivo[]>();
  const incluir = (i: ItemArquivo) => {
    porLink.set(i.link, i);
    for (const t of new Set([chaveTitulo(i.titulo), chaveTitulo(i.tituloOriginal ?? "")])) {
      if (t) porTitulo.set(t, [...(porTitulo.get(t) ?? []), i]);
    }
  };
  itens.forEach(incluir);
  return {
    incluir,
    achar(a: FishingArticle): ItemArquivo | undefined {
      const mesmoLink = porLink.get(a.url);
      if (mesmoLink) return mesmoLink;
      // Título próprio do Radar se repete ("Protesto de pescadores no Pará: RGP"):
      // aí só o título da fonte serve para comparar.
      const alvo = a.tituloOriginal ?? a.title;
      return porTitulo.get(chaveTitulo(alvo))?.find(
        (i) =>
          chaveTitulo(i.tituloOriginal ?? i.titulo) === chaveTitulo(alvo) &&
          // "Defeso do camarão começa" de outro ano é outra notícia.
          Math.abs(Date.parse(i.publicadoEm) - Date.parse(a.publishedAt)) < 45 * DIA_MS,
      );
    },
  };
}

/**
 * Guarda o que uma lista do Radar está mostrando.
 * lista: tudo o que está na tela agora; o que era desta lista e sumiu ganha a hora de saída.
 * avulsas: só guardar, sem controlar entrada e saída.
 */
export function registrar(
  secao: string,
  lista: FishingArticle[],
  opcoes: { avulsas?: FishingArticle[]; marcarSaida?: boolean } = {},
): Promise<void> {
  return emFila(async () => {
    const dados = await carregar();
    const indice = memoria!.indice;
    const agora = new Date().toISOString();
    let mudou = false;

    const guardar = (a: FishingArticle): ItemArquivo => {
      const existente = indice.achar(a);
      if (existente) {
        // A mesma notícia chegou agora por um órgão oficial: vale a fonte oficial.
        if (a.official && !existente.oficial && isOfficialSource(a.sourceUrl)) {
          existente.oficial = true;
          existente.fonte = a.source;
          existente.link = a.url;
          if (a.sourceUrl) existente.fonteUrl = a.sourceUrl;
          mudou = true;
        }
        return existente;
      }
      const item: ItemArquivo = {
        id: `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}`,
        titulo: a.title.slice(0, 300),
        ...(a.tituloOriginal ? { tituloOriginal: a.tituloOriginal.slice(0, 300) } : {}),
        fonte: a.source.slice(0, 120),
        ...(a.sourceUrl ? { fonteUrl: a.sourceUrl.slice(0, 500) } : {}),
        link: a.url,
        publicadoEm: a.publishedAt,
        guardadaEm: agora,
        secoes: [],
        categoria: a.category,
        oficial: isOfficialSource(a.sourceUrl),
      };
      dados.itens.push(item);
      indice.incluir(item);
      mudou = true;
      return item;
    };

    const naTela = new Set<ItemArquivo>();
    for (const a of lista) {
      const item = guardar(a);
      naTela.add(item);
      if (!item.secoes.includes(secao)) {
        item.secoes.push(secao);
        delete item.saiuEm;
        mudou = true;
      }
    }
    for (const a of opcoes.avulsas ?? []) guardar(a);

    if (opcoes.marcarSaida ?? true) {
      for (const item of dados.itens) {
        if (!item.secoes.includes(secao) || naTela.has(item)) continue;
        item.secoes = item.secoes.filter((s) => s !== secao);
        if (item.secoes.length === 0) item.saiuEm = agora;
        mudou = true;
      }
    }
    if (mudou) await gravar(dados);
  });
}

/** Tira da tela o que foi ocultado no painel e avisa quando a fonte não foi confirmada. */
export async function aplicarArquivo(artigos: FishingArticle[]): Promise<FishingArticle[]> {
  const dados = await emFila(carregar);
  const indice = memoria!.indice;
  return artigos.flatMap((a) => {
    const { tituloOriginal: _fora, ...limpo } = a;
    const item = indice.achar(a);
    if (item?.oculta) return [];
    // Prazo de benefício sem conferência e título com defeito não vão para a tela.
    const original = { ...a, title: a.tituloOriginal ?? a.title };
    if (item ? motivoSegurada(item) : motivoParaSegurar(original)) return [];
    if (item && seloDoItem(item, dados.sites) === "nao_confirmada") {
      return [{ ...limpo, official: false, naoConfirmada: true as const }];
    }
    // Resultado de busca não fica guardado, mas leva o mesmo selo.
    if (!item && !a.official && assuntoSensivel(original.title)) {
      return [{ ...limpo, naoConfirmada: true as const }];
    }
    return [limpo];
  });
}

export async function consultarArquivo(filtro: FiltroArquivo): Promise<PaginaArquivo> {
  return filtrarArquivo(await emFila(carregar), filtro);
}

/* ---------- conferência do site da fonte ---------- */

const ipInterno = (ip: string) =>
  /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1?$|f[cd]|fe80|::ffff:)/i.test(
    ip,
  );

/** O site responde? Bloqueio de robô (403, 429...) conta como site que existe. */
export async function siteResponde(site: string, oficial: boolean): Promise<boolean> {
  try {
    const { address } = await lookup(site);
    if (ipInterno(address)) return false;
    // Domínio .gov.br só existe para governo, e muitos bloqueiam servidor de fora:
    // para eles basta o endereço existir.
    if (oficial) return true;
    const r = await fetch(`https://${site}/`, {
      signal: AbortSignal.timeout(15000),
      headers: {
        "User-Agent": "RadarDaPesca/1.0 (+https://radardapesca.aquadastro.online)",
        Accept: "text/html",
      },
    });
    await r.body?.cancel();
    if (r.ok || [401, 403, 405, 406, 429, 451].includes(r.status)) return true;
    return r.status === 503 && /cloudflare/i.test(r.headers.get("server") ?? "");
  } catch {
    return false;
  }
}

export async function conferirSites(
  responde: (site: string, oficial: boolean) => Promise<boolean> = siteResponde,
  maximo = 40,
): Promise<void> {
  const dados = await emFila(carregar);
  const agora = Date.now();
  const sites = new Map<string, boolean>();
  for (const i of dados.itens) {
    const site = siteDaFonte(i.fonteUrl);
    if (site) sites.set(site, isOfficialSource(i.fonteUrl));
  }
  const vez = [...sites]
    .filter(([site]) => {
      const s = dados.sites[site];
      if (!s) return true;
      // Abriu: olha de novo em 7 dias. Falhou: insiste logo; já marcado: 2 vezes por dia.
      const espera = s.falhas === 0 ? 7 * DIA_MS : s.falhas < FALHAS_PARA_MARCAR ? 0 : DIA_MS / 2;
      return agora - Date.parse(s.conferidoEm) >= espera;
    })
    .slice(0, maximo);

  const resultados: { site: string; ok: boolean }[] = [];
  for (let i = 0; i < vez.length; i += 5) {
    resultados.push(
      ...(await Promise.all(
        vez
          .slice(i, i + 5)
          .map(async ([site, oficial]) => ({ site, ok: await responde(site, oficial) })),
      )),
    );
  }
  // Tudo falhou de uma vez: o problema é a internet do servidor, não as fontes.
  if (resultados.length === 0) return;
  if (resultados.length >= 5 && resultados.every((r) => !r.ok)) return;

  await emFila(async () => {
    const atual = await carregar();
    const quando = new Date().toISOString();
    for (const { site, ok } of resultados) {
      const antes = atual.sites[site];
      const abriuEm = ok ? quando : antes?.abriuEm;
      atual.sites[site] = {
        falhas: ok ? 0 : (antes?.falhas ?? 0) + 1,
        conferidoEm: quando,
        ...(abriuEm ? { abriuEm } : {}),
      };
    }
    await gravar(atual);
  });
}

/** Uma vez por mês tira as comuns com mais de 6 meses. */
export function limpezaMensal(agora = new Date()): Promise<number> {
  return emFila(async () => {
    const dados = await carregar();
    if (agora.getTime() - Date.parse(dados.ultimaLimpeza) < DIAS_ENTRE_LIMPEZAS * DIA_MS) return 0;
    const antes = dados.itens.length;
    dados.itens = limparAntigas(dados.itens, agora);
    memoria!.indice = indices(dados.itens);
    const usados = new Set(dados.itens.map((i) => siteDaFonte(i.fonteUrl)));
    for (const site of Object.keys(dados.sites)) if (!usados.has(site)) delete dados.sites[site];
    dados.ultimaLimpeza = agora.toISOString();
    await gravar(dados);
    return antes - dados.itens.length;
  });
}

/* ---------- painel (mesma senha do /admin) ---------- */

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export interface PainelArquivo {
  total: number;
  oficiais: number;
  naoConfirmadas: number;
  ocultas: number;
  seguradas: number;
  bytes: number;
  itens: {
    id: string;
    titulo: string;
    fonte: string;
    link: string;
    guardadaEm: string;
    selo: string;
    marcada: boolean;
    oculta: boolean;
    liberada: boolean;
    /** Por que está fora do site, esperando conferência. */
    motivo: string | null;
  }[];
}

export async function painelArquivo(request: Request): Promise<Response> {
  const bloqueio = conferirSenha(request);
  if (bloqueio) return bloqueio;
  const dados = await emFila(carregar);
  const tamanho = await stat(caminho()).catch(() => null);
  const itens = dados.itens.map((i) => ({
    id: i.id,
    titulo: i.titulo,
    fonte: i.fonte,
    link: i.link,
    guardadaEm: i.guardadaEm,
    selo: seloDoItem(i, dados.sites),
    marcada: i.marcadaNaoConfirmada === true,
    oculta: i.oculta === true,
    liberada: i.liberada === true,
    motivo: motivoSegurada(i),
  }));
  const corpo: PainelArquivo = {
    total: itens.length,
    oficiais: itens.filter((i) => i.selo === "oficial").length,
    naoConfirmadas: itens.filter((i) => i.selo === "nao_confirmada").length,
    ocultas: itens.filter((i) => i.oculta).length,
    seguradas: itens.filter((i) => i.motivo && !i.oculta).length,
    bytes: tamanho?.size ?? 0,
    itens: itens.reverse(),
  };
  return json(corpo);
}

export async function mudarItemArquivo(request: Request): Promise<Response> {
  const bloqueio = conferirSenha(request);
  if (bloqueio) return bloqueio;
  const corpo = (await request.json().catch(() => null)) as {
    id?: unknown;
    acao?: unknown;
  } | null;
  return emFila(async () => {
    const dados = await carregar();
    const item = dados.itens.find((i) => i.id === corpo?.id);
    if (!item) return json({ erro: "Notícia não encontrada." }, 404);
    if (corpo?.acao === "ocultar") item.oculta = true;
    else if (corpo?.acao === "mostrar") delete item.oculta;
    else if (corpo?.acao === "marcar") item.marcadaNaoConfirmada = true;
    else if (corpo?.acao === "desmarcar") delete item.marcadaNaoConfirmada;
    else if (corpo?.acao === "liberar") item.liberada = true;
    else if (corpo?.acao === "segurar") delete item.liberada;
    else return json({ erro: "Ação inválida." }, 400);
    await gravar(dados);
    return json({ ok: true });
  });
}
