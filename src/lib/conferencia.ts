/**
 * Regra de conferência antes de publicar (26/12/2026).
 * O Radar só recebe o TÍTULO e a FONTE da notícia, não o texto dela. Por isso, na dúvida,
 * a notícia fica segurada no painel (/admin-arquivo) até o Ed abrir a fonte e liberar.
 */
export interface ParaConferir {
  /** Título publicado pela fonte. */
  title: string;
  official?: boolean | undefined;
  publishedAt: string;
}

const norm = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\s\u2010-\u2015-]+/g, " ");

/** Benefício, documento ou entrevista do pescador: errar aqui faz o pescador perder direito. */
const BENEFICIO =
  /\b(seguro ?defeso|seguro desemprego d[oae]s? pescador(es)?|rgp|reap|pesqbrasil|carteiras? d[eo]s? pescador(es)?|registro geral da (atividade pesqueira|pesca)|relatorios? de exercicio da atividade pesqueira)\b/;
const ENTREVISTA = /\bentrevistas?\b/;
const PESCADOR = /\b(pescador(a|es|as)?|defeso)\b/;
const REAP = /\b(reap|relatorios? de exercicio da atividade pesqueira)\b/;
const SEGURO = /\bseguro ?defeso\b|\bseguro desemprego d[oae]s? pescador/;
const PEDIR =
  /\b(solicit\w*|pedir|pedidos?|requer\w*|dar entrada|entrada (no|do|ao)|inscri\w*|habilita\w*)\b/;

const MES =
  "(janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)";
const DIA_FIXO = new RegExp(`\\b\\d{1,2}[oº°]? de ${MES}\\b|\\b\\d{1,2}/\\d{1,2}\\b`);
const PRAZO = new RegExp(
  [
    "\\bprazos?\\b",
    "\\bprorrog\\w*",
    "\\bdata limite\\b",
    "\\bultim[oa]s? (dias?|semanas?|chances?)\\b",
    `\\bate (o |a |as )?(dia |proxim[oa] |fim |final )?(\\d{1,2}|segunda|terca|quarta|quinta|sexta|sabado|domingo|amanha|hoje|${MES}|d[eo] )`,
    "\\b(termina|terminam|encerra|encerram|vence|vencem|acaba|acabam)\\b",
  ].join("|"),
);

export function falaDeBeneficio(titulo: string): boolean {
  const t = norm(titulo);
  return BENEFICIO.test(t) || (ENTREVISTA.test(t) && PESCADOR.test(t));
}

/** Assunto em que a notícia de imprensa leva o selo "Fonte não confirmada". */
export function assuntoSensivel(titulo: string): boolean {
  return falaDeBeneficio(titulo) || /\bportarias?\b/.test(norm(titulo));
}

/**
 * Prazo já conferido na página oficial: MPA, 22/12/2026, entrega do REAP até 31/12/2026.
 * Só vale para notícia de órgão oficial que fala do REAP (e não do pedido do seguro).
 */
function prazoReapConferido(t: string, n: ParaConferir): boolean {
  const dia = Date.parse(n.publishedAt);
  const datas = t.match(new RegExp(DIA_FIXO.source, "g")) ?? [];
  return (
    n.official === true &&
    REAP.test(t) &&
    datas.every((d) => /^31( de dezembro|\/12)$/.test(d)) &&
    !/\bprorrog/.test(t) &&
    dia >= Date.parse("2026-12-01T00:00:00-03:00") &&
    dia < Date.parse("2027-01-01T00:00:00-03:00")
  );
}

/** Por que a notícia precisa esperar a conferência do Ed? null = pode entrar. */
export function motivoParaSegurar(n: ParaConferir): string | null {
  const t = norm(n.title).trim();
  if (/\.(png|jpe?g|webp|gif|svg|pdf|docx?|xlsx?|pptx?|zip|mp4)$/.test(t)) {
    return "O título é nome de arquivo, e não de notícia.";
  }
  if (!falaDeBeneficio(n.title) || !PRAZO.test(t)) return null;
  if (SEGURO.test(t) && PEDIR.test(t) && DIA_FIXO.test(t)) {
    return "Dá uma data fixa para pedir o Seguro-Defeso. O prazo do seguro depende do início de cada defeso. Veja se a data não é do REAP.";
  }
  if (prazoReapConferido(t, n)) return null;
  return n.official
    ? "Fala de prazo. Abra a fonte e confira se o link funciona, para quem vale e as datas."
    : "Fala de prazo e não é de órgão oficial. Confirme no MPA, MTE, INSS ou Diário Oficial.";
}
