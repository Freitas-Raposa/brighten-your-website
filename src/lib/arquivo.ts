/**
 * Arquivo de notícias do Radar (25/12/2026): nenhuma notícia some sem deixar registro.
 * Aqui ficam os tipos e as regras que servem no navegador e no servidor.
 */
import { combinaComCategoria, type NewsCategory } from "./fishing-news";
import { assuntoSensivel, motivoParaSegurar } from "./conferencia";

/** Notícia comum fica 6 meses. A de órgão oficial não tem prazo. */
export const MESES_GUARDA = 6;
export const DIAS_ENTRE_LIMPEZAS = 30;
/** Quantas vezes seguidas o site da fonte precisa falhar para ganhar o selo "não confirmada". */
export const FALHAS_PARA_MARCAR = 3;
export const POR_PAGINA = 24;

export type Selo = "oficial" | "nao_confirmada" | "em_conferencia" | "comum";
export type FiltroSelo = "todas" | "oficial" | "nao_confirmada";

/** Só texto leve: sem foto, sem resumo e sem matéria copiada. */
export interface ItemArquivo {
  id: string;
  titulo: string;
  /** Título publicado pela fonte, quando o Radar mostra um título próprio. Só para busca e repetidas. */
  tituloOriginal?: string;
  fonte: string;
  fonteUrl?: string;
  link: string;
  publicadoEm: string;
  /** Quando o Radar guardou a notícia. */
  guardadaEm: string;
  /** Quando ela saiu de todas as listas do Radar. */
  saiuEm?: string;
  /** Listas do Radar em que ela está agora (capa, portarias...). */
  secoes: string[];
  categoria: Exclude<NewsCategory, "todas">;
  oficial: boolean;
  /** Marcada à mão no painel. */
  marcadaNaoConfirmada?: true;
  /** Retirada do site pelo painel (pedido de correção ou de retirada). */
  oculta?: true;
  /** O Ed conferiu na fonte e liberou uma notícia que a regra tinha segurado. */
  liberada?: true;
}

export interface SituacaoSite {
  falhas: number;
  conferidoEm: string;
  abriuEm?: string;
}

export interface DadosArquivo {
  versao: 1;
  itens: ItemArquivo[];
  sites: Record<string, SituacaoSite>;
  ultimaLimpeza: string;
  /** Versão do filtro de assunto já passada nas notícias guardadas. */
  filtro?: number;
}

/** O que vai para a página. */
export interface NoticiaGuardada {
  id: string;
  titulo: string;
  fonte: string;
  link: string;
  publicadoEm: string;
  guardadaEm: string;
  saiuEm?: string;
  /** Ainda aparece em alguma lista do Radar. */
  naLista: boolean;
  categoria: Exclude<NewsCategory, "todas">;
  selo: Selo;
}

export interface FiltroArquivo {
  q: string;
  categoria: NewsCategory;
  selo: FiltroSelo;
  pagina: number;
}

export interface PaginaArquivo {
  itens: NoticiaGuardada[];
  total: number;
  pagina: number;
  paginas: number;
}

/** Sem acento, minúsculo e com "1.323" igual a "1323". */
export function normalizarBusca(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/(\d)\.(?=\d{3}(?!\d))/g, "$1")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function chaveTitulo(titulo: string): string {
  return normalizarBusca(titulo).replace(/ /g, "").slice(0, 70);
}

/** Domínio do site da fonte, ou null quando o endereço não serve. */
export function siteDaFonte(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const host = u.hostname.toLowerCase();
    return /^([a-z0-9-]+\.)+[a-z][a-z0-9-]+$/.test(host) ? host : null;
  } catch {
    return null;
  }
}

/** Motivo para a notícia guardada continuar fora do site, ou null quando ela pode aparecer. */
export function motivoSegurada(item: ItemArquivo): string | null {
  if (item.liberada) return null;
  return motivoParaSegurar({
    title: item.tituloOriginal ?? item.titulo,
    official: item.oficial,
    publishedAt: item.publicadoEm,
  });
}

/** Não confirmada vem antes de oficial: nunca mostrar dúvida como se fosse oficial. */
export function seloDoItem(item: ItemArquivo, sites: Record<string, SituacaoSite>): Selo {
  if (item.marcadaNaoConfirmada) return "nao_confirmada";
  const site = siteDaFonte(item.fonteUrl);
  if (!site) return "nao_confirmada";
  const situacao = sites[site];
  if (situacao && situacao.falhas >= FALHAS_PARA_MARCAR) return "nao_confirmada";
  if (item.oficial) return "oficial";
  // Benefício, documento, entrevista ou portaria só pela imprensa: falta a confirmação oficial.
  if (assuntoSensivel(item.tituloOriginal ?? item.titulo)) return "nao_confirmada";
  return situacao?.abriuEm ? "comum" : "em_conferencia";
}

export function filtrarArquivo(dados: DadosArquivo, filtro: FiltroArquivo): PaginaArquivo {
  const palavras = normalizarBusca(filtro.q).split(" ").filter(Boolean);
  const achados = dados.itens
    .filter((i) => !i.oculta && !motivoSegurada(i))
    .map((i) => ({ i, selo: seloDoItem(i, dados.sites) }))
    .filter(({ i, selo }) => {
      if (filtro.selo !== "todas" && selo !== filtro.selo) return false;
      const original = i.tituloOriginal ?? "";
      const base = { category: i.categoria, title: i.titulo, summary: original };
      if (!combinaComCategoria(base, filtro.categoria)) return false;
      const texto = normalizarBusca(`${i.titulo} ${original} ${i.fonte}`);
      return palavras.every((p) => texto.includes(p));
    })
    .sort((a, b) => Date.parse(b.i.publicadoEm) - Date.parse(a.i.publicadoEm));

  const paginas = Math.max(1, Math.ceil(achados.length / POR_PAGINA));
  const pagina = Math.min(Math.max(1, filtro.pagina), paginas);
  return {
    itens: achados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA).map(({ i, selo }) => ({
      id: i.id,
      titulo: i.titulo,
      fonte: i.fonte,
      link: i.link,
      publicadoEm: i.publicadoEm,
      guardadaEm: i.guardadaEm,
      ...(i.saiuEm ? { saiuEm: i.saiuEm } : {}),
      naLista: i.secoes.length > 0,
      categoria: i.categoria,
      selo,
    })),
    total: achados.length,
    pagina,
    paginas,
  };
}

/** Tira as notícias comuns com mais de 6 meses. Oficial nunca sai; a que ainda está no ar também não. */
export function limparAntigas(itens: ItemArquivo[], agora: Date): ItemArquivo[] {
  const limite = new Date(agora);
  limite.setMonth(limite.getMonth() - MESES_GUARDA);
  return itens.filter(
    (i) => i.oficial || i.secoes.length > 0 || Date.parse(i.guardadaEm) >= limite.getTime(),
  );
}

export function dataHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "sem data";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  })
    .format(d)
    .replace(",", " às");
}

export function dataCurta(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "sem data";
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo" }).format(d);
}
