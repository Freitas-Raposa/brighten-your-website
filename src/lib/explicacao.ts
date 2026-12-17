import type { NewsCategory } from "./fishing-news";

/**
 * "Explicação do Radar" (Tarefa 2 do plano de melhorias): texto próprio do Radar
 * preso a uma notícia, com o que muda, o que não muda, o que fazer agora e a fonte oficial.
 */
export interface Explicacao {
  id: string;
  /** Link da notícia (é por ele que a explicação fica presa à notícia). */
  url: string;
  /** Título da notícia, para achar na lista do painel. */
  titulo: string;
  oQueMuda: string;
  oQueNaoMuda: string;
  oQueFazer: string;
  /** Órgão e nome/número do documento oficial. */
  fonte: string;
  /** Data do documento oficial (AAAA-MM-DD). */
  dataFonte: string;
  /** Link do documento oficial. */
  linkFonte: string;
  /** Quando a explicação foi publicada ou mudada pela última vez (ISO). */
  conferidoEm: string;
}

export type ExplicacaoEnvio = Omit<Explicacao, "id" | "conferidoEm"> & { id?: string };

/** Notícias destes assuntos precisam de explicação do Radar. */
export const CATEGORIAS_QUE_PEDEM_EXPLICACAO: NewsCategory[] = ["seguro_defeso", "entrevistas", "legislacao", "congresso"];

export const LIMITE_TEXTO = 600;

function linkValido(valor: string): boolean {
  try {
    const u = new URL(valor);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/** Limpa os campos e devolve a mensagem do problema, ou null se estiver tudo certo. */
export function validarExplicacao(e: ExplicacaoEnvio): string | null {
  if (!linkValido(e.url)) return "Escolha a notícia que vai ser explicada.";
  if (!e.oQueMuda.trim()) return "Preencha \"O que muda\".";
  if (!e.oQueNaoMuda.trim()) return "Preencha \"O que não muda\".";
  if (!e.oQueFazer.trim()) return "Preencha \"O que fazer agora\".";
  if (!e.fonte.trim()) return "Preencha a fonte oficial (órgão e número do documento).";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.dataFonte)) return "Preencha a data do documento oficial.";
  if (!linkValido(e.linkFonte)) return "Cole o link do documento oficial (começando com https://).";
  for (const campo of [e.oQueMuda, e.oQueNaoMuda, e.oQueFazer, e.fonte]) {
    if (campo.length > LIMITE_TEXTO) return `Cada campo pode ter até ${LIMITE_TEXTO} letras.`;
  }
  return null;
}

/** AAAA-MM-DD ou ISO → DD/MM/AAAA. */
export function dataBR(valor: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(valor);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : valor;
}
