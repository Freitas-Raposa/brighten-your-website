/**
 * Porta única das listas do Radar: busca no Google Notícias no máximo a cada 4 minutos
 * (antes cada visita fazia dezenas de buscas, com risco de o Google bloquear o site),
 * guarda tudo no arquivo e aplica o que foi marcado no painel.
 */
import { fetchFishingNews, type FishingArticle } from "./fishing-news.server";
import { fetchAcompanhamento, fetchCidade } from "./acompanhamento.server";
import { fetchPortarias } from "./portarias.server";
import { fetchLeisPesca } from "./leis.server";
import { fetchBuscaPesca } from "./busca.server";
import { TOPICS, type TopicId } from "./acompanhamento";
import { splitRecentAndArchivedArticles } from "./fishing-news";
import { aplicarArquivo, conferirSites, limpezaMensal, registrar } from "./arquivo.server";

const VALIDADE_MS = 4 * 60 * 1000;
const VALIDADE_FALHA_MS = 30 * 1000;
const guardados = new Map<string, { ate: number; valor: Promise<unknown> }>();

function comCache<T>(chave: string, falhou: (v: T) => boolean, buscar: () => Promise<T>) {
  const atual = guardados.get(chave);
  if (atual && atual.ate > Date.now()) return atual.valor as Promise<T>;
  const registro = { ate: Date.now() + VALIDADE_MS, valor: buscar() as Promise<unknown> };
  guardados.set(chave, registro);
  registro.valor.then(
    (v) => {
      if (falhou(v as T)) registro.ate = Date.now() + VALIDADE_FALHA_MS;
    },
    () => guardados.delete(chave),
  );
  return registro.valor as Promise<T>;
}

/** Problema no disco não pode derrubar o site: registra o erro e segue mostrando as notícias. */
async function semDerrubar(acao: () => Promise<unknown>): Promise<void> {
  try {
    await acao();
  } catch (e) {
    console.error("[arquivo] não consegui guardar as notícias", e);
  }
}

async function comArquivo<T extends { articles: FishingArticle[] }>(r: T): Promise<T> {
  try {
    return { ...r, articles: await aplicarArquivo(r.articles) };
  } catch (e) {
    console.error("[arquivo] não consegui ler o arquivo de notícias", e);
    return r;
  }
}

export async function listaCapa() {
  const r = await comCache(
    "capa",
    (v) => !v.isLive,
    async () => {
      const resposta = await fetchFishingNews();
      if (resposta.isLive) {
        const { recent, archived } = splitRecentAndArchivedArticles(resposta.articles);
        await semDerrubar(() =>
          // Se parte das buscas falhou, ninguém é dado como "saiu".
          registrar("capa", recent, { avulsas: archived, marcarSaida: resposta.completa }),
        );
      }
      return resposta;
    },
  );
  return comArquivo(r);
}

async function listaSimples<T extends { articles: FishingArticle[]; unavailable: boolean }>(
  secao: string,
  buscar: () => Promise<T>,
): Promise<T> {
  const r = await comCache(
    secao,
    (v) => v.unavailable,
    async () => {
      const resposta = await buscar();
      if (!resposta.unavailable) await semDerrubar(() => registrar(secao, resposta.articles));
      return resposta;
    },
  );
  return comArquivo(r);
}

export const listaAcompanhamento = (topic: TopicId) =>
  listaSimples(`acompanhamento-${topic}`, () => fetchAcompanhamento(topic));

/** Notícias de uma cidade: guarda, mas sem controlar saída (a lista só existe quando alguém abre). */
export async function listaCidade(city: string) {
  const r = await fetchCidade(city);
  await semDerrubar(() => registrar("cidade", [], { avulsas: r.articles, marcarSaida: false }));
  return comArquivo(r);
}

/** Busca digitada por visitante não entra no arquivo; só a lista que o Radar mostra sozinho. */
export async function listaPortarias(term: string) {
  if (term) return comArquivo(await fetchPortarias(term));
  return listaSimples("portarias", () => fetchPortarias(""));
}

export async function listaLeis(term?: string) {
  if (term) return comArquivo(await fetchLeisPesca(term));
  return listaSimples("leis", () => fetchLeisPesca());
}

/** Busca do site: não guarda, mas passa pela mesma conferência. */
export const listaBusca = async (term: string) => comArquivo(await fetchBuscaPesca(term));

/* ---------- rotina automática ---------- */

const INTERVALO_MS = 15 * 60 * 1000;

export async function rodarRotina(): Promise<void> {
  await semDerrubar(listaCapa);
  for (const t of TOPICS) await semDerrubar(() => listaAcompanhamento(t.id));
  await semDerrubar(() => listaPortarias(""));
  await semDerrubar(() => listaLeis());
  await semDerrubar(() => conferirSites());
  await semDerrubar(() => limpezaMensal());
}

/** Liga uma vez só: guarda notícia mesmo quando ninguém está visitando o site. */
export function ligarRotina(): void {
  const g = globalThis as { __radarRotina?: ReturnType<typeof setInterval> };
  if (g.__radarRotina) return;
  let rodando = false;
  const rodar = () => {
    if (rodando) return;
    rodando = true;
    void rodarRotina().finally(() => {
      rodando = false;
    });
  };
  g.__radarRotina = setInterval(rodar, INTERVALO_MS);
  g.__radarRotina.unref?.();
  setTimeout(rodar, 5000).unref?.();
}
