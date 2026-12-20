/**
 * Calendário dos defesos (Tarefas 24 e 28).
 * Regra do site: só entra período tirado de fonte oficial. Os períodos abaixo são os
 * mesmos já conferidos na planilha oficial do MPA (ver REFERENCIAS em acompanhamento.ts).
 * Estado sem período aqui aparece como "a confirmar", com link para a planilha do MPA.
 */
import { PLANILHA_DEFESOS_PDF, REFERENCIAS_CONFERIDAS_EM } from "./acompanhamento";

export interface DiaMes {
  dia: number;
  /** 1 a 12 */
  mes: number;
}

export interface Defeso {
  id: string;
  titulo: string;
  /** Siglas dos estados onde vale. */
  estados: string[];
  inicio: DiaMes;
  fim: DiaMes;
  ato: string;
  area: string;
  fonte: string;
  conferidoEm: string;
  /** Espécies, como estão na planilha oficial do MPA. */
  especies: string[];
  /** Completa a frase "A pesca ___ volta a ser liberada" (ex.: "do camarão"). */
  pesca: string;
}

const MPA_CAMARAO_75 =
  "https://www.gov.br/mpa/pt-br/assuntos/cadastro-registro-e-monitoramento/monitoramento-da-aquicultura-e-da-pesca-1/declaracao-de-estoque/marinho/camarao/portaria-mdic-mma-ndeg-75-de-20-de-dezembro-de-2017-amapa-para-e-piaui";

export const DEFESOS: Defeso[] = [
  {
    id: "camarao-ma",
    titulo: "Camarão rosa, branco e sete-barbas",
    estados: ["MA"],
    inicio: { dia: 1, mes: 1 },
    fim: { dia: 31, mes: 5 },
    ato: "Portaria Interministerial MDIC/MMA nº 75/2017",
    area: "Maranhão — pesca desembarcada artesanal",
    fonte: MPA_CAMARAO_75,
    conferidoEm: REFERENCIAS_CONFERIDAS_EM,
    especies: ["Camarão-rosa", "Camarão-branco", "Camarão-sete-barbas"],
    pesca: "do camarão",
  },
  {
    id: "camarao-ap-pa-pi",
    titulo: "Camarões no Amapá, Pará e Piauí",
    estados: ["AP", "PA", "PI"],
    inicio: { dia: 15, mes: 12 },
    fim: { dia: 15, mes: 2 },
    ato: "Portaria Interministerial MDIC/MMA nº 15/2018",
    area: "Amapá, Pará e Piauí",
    fonte: PLANILHA_DEFESOS_PDF,
    conferidoEm: REFERENCIAS_CONFERIDAS_EM,
    especies: ["Camarão-rosa", "Camarão-branco", "Camarão-sete-barbas"],
    pesca: "do camarão",
  },
  {
    id: "piracema-ma",
    titulo: "Piracema — rios do Maranhão",
    estados: ["MA"],
    inicio: { dia: 1, mes: 12 },
    fim: { dia: 30, mes: 3 },
    ato: "Portaria IBAMA nº 85/2003",
    area: "Pindaré, Maracaçumé, Mearim, Itapecuru, Corda, Munim, Turiaçu, Flores, Balsas, Grajaú, lagos e açudes públicos",
    fonte: PLANILHA_DEFESOS_PDF,
    conferidoEm: REFERENCIAS_CONFERIDAS_EM,
    especies: ["Todas as espécies dos rios e lagos"],
    pesca: "nos rios e lagos",
  },
  {
    id: "piracema-parnaiba",
    titulo: "Piracema — bacia do rio Parnaíba",
    estados: ["MA", "PI", "CE"],
    inicio: { dia: 15, mes: 11 },
    fim: { dia: 16, mes: 3 },
    ato: "Instrução Normativa MMA nº 40/2005",
    area: "Maranhão, Piauí e Ceará",
    fonte: PLANILHA_DEFESOS_PDF,
    conferidoEm: REFERENCIAS_CONFERIDAS_EM,
    especies: ["Todas as espécies do rio Parnaíba"],
    pesca: "na bacia do Parnaíba",
  },
  {
    id: "piracema-tocantins",
    titulo: "Piracema — rios Tocantins e Gurupi",
    estados: ["GO", "MT", "TO", "PA", "MA"],
    inicio: { dia: 1, mes: 11 },
    fim: { dia: 28, mes: 2 },
    ato: "Instrução Normativa Interministerial MPA/MMA nº 13/2011",
    area: "GO, MT, TO, PA e MA",
    fonte: PLANILHA_DEFESOS_PDF,
    conferidoEm: REFERENCIAS_CONFERIDAS_EM,
    especies: ["Todas as espécies dos rios Tocantins e Gurupi"],
    pesca: "nos rios Tocantins e Gurupi",
  },
];

export const ESTADOS: { sigla: string; nome: string }[] = [
  { sigla: "AC", nome: "Acre" },
  { sigla: "AL", nome: "Alagoas" },
  { sigla: "AP", nome: "Amapá" },
  { sigla: "AM", nome: "Amazonas" },
  { sigla: "BA", nome: "Bahia" },
  { sigla: "CE", nome: "Ceará" },
  { sigla: "DF", nome: "Distrito Federal" },
  { sigla: "ES", nome: "Espírito Santo" },
  { sigla: "GO", nome: "Goiás" },
  { sigla: "MA", nome: "Maranhão" },
  { sigla: "MT", nome: "Mato Grosso" },
  { sigla: "MS", nome: "Mato Grosso do Sul" },
  { sigla: "MG", nome: "Minas Gerais" },
  { sigla: "PA", nome: "Pará" },
  { sigla: "PB", nome: "Paraíba" },
  { sigla: "PR", nome: "Paraná" },
  { sigla: "PE", nome: "Pernambuco" },
  { sigla: "PI", nome: "Piauí" },
  { sigla: "RJ", nome: "Rio de Janeiro" },
  { sigla: "RN", nome: "Rio Grande do Norte" },
  { sigla: "RS", nome: "Rio Grande do Sul" },
  { sigla: "RO", nome: "Rondônia" },
  { sigla: "RR", nome: "Roraima" },
  { sigla: "SC", nome: "Santa Catarina" },
  { sigla: "SP", nome: "São Paulo" },
  { sigla: "SE", nome: "Sergipe" },
  { sigla: "TO", nome: "Tocantins" },
];

export const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function nomeEstado(sigla: string): string {
  return ESTADOS.find((e) => e.sigla === sigla)?.nome ?? sigla;
}

export function defesosDoEstado(sigla: string): Defeso[] {
  return DEFESOS.filter((d) => d.estados.includes(sigla));
}

const DIA_MS = 24 * 60 * 60 * 1000;

/** Data de hoje sem hora, no fuso de Brasília. */
export function hojeBR(agora: Date = new Date()): Date {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(agora);
  const [a = 1970, m = 1, d = 1] = partes.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}

function data(ano: number, dm: DiaMes): Date {
  return new Date(Date.UTC(ano, dm.mes - 1, dm.dia));
}

/** O defeso atravessa a virada do ano? (ex.: 1º/dez a 30/mar) */
function viraOAno(d: Defeso): boolean {
  return d.fim.mes < d.inicio.mes || (d.fim.mes === d.inicio.mes && d.fim.dia < d.inicio.dia);
}

export interface Periodo {
  inicio: Date;
  fim: Date;
}

/** Período em andamento hoje, ou o próximo. */
export function periodoAtualOuProximo(d: Defeso, hoje: Date = hojeBR()): Periodo {
  const ano = hoje.getUTCFullYear();
  for (const a of [ano - 1, ano, ano + 1]) {
    const inicio = data(a, d.inicio);
    const fim = data(viraOAno(d) ? a + 1 : a, d.fim);
    if (fim.getTime() >= hoje.getTime()) return { inicio, fim };
  }
  return { inicio: data(ano + 1, d.inicio), fim: data(viraOAno(d) ? ano + 2 : ano + 1, d.fim) };
}

export function diasEntre(de: Date, ate: Date): number {
  return Math.round((ate.getTime() - de.getTime()) / DIA_MS);
}

/**
 * Prazo para pedir o Seguro-Defeso pela Resolução CODEFAT nº 1.045/2026:
 * de 30 dias antes até 90 dias depois do início do defeso; se o defeso durar
 * até 90 dias, até o último dia do defeso.
 */
export function prazoDoPedido(p: Periodo): Periodo {
  const abre = new Date(p.inicio.getTime() - 30 * DIA_MS);
  const duracao = diasEntre(p.inicio, p.fim) + 1;
  const fecha = duracao <= 90 ? p.fim : new Date(p.inicio.getTime() + 90 * DIA_MS);
  return { inicio: abre, fim: fecha };
}

export const URL_CODEFAT_1045 =
  "https://portalfat.trabalho.gov.br/wp-content/uploads/2026/10/Resolucao-Codefat-MTE-no-1045-de-8-de-outubro-de-2026-Altera-a-1027-Prazo-SDPA.pdf";

export type SituacaoPrazo =
  | { tipo: "antes"; dias: number; prazo: Periodo }
  | { tipo: "aberto"; dias: number; prazo: Periodo }
  | { tipo: "fechado"; prazo: Periodo };

/** Contagem regressiva do prazo do pedido para o período em andamento/próximo. */
export function situacaoDoPrazo(d: Defeso, hoje: Date = hojeBR()): SituacaoPrazo {
  const periodo = periodoAtualOuProximo(d, hoje);
  const prazo = prazoDoPedido(periodo);
  if (hoje < prazo.inicio) return { tipo: "antes", dias: diasEntre(hoje, prazo.inicio), prazo };
  if (hoje <= prazo.fim) return { tipo: "aberto", dias: diasEntre(hoje, prazo.fim), prazo };
  return { tipo: "fechado", prazo };
}

export function formatarData(d: Date): string {
  return d.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

export function formatarDiaMes(dm: DiaMes): string {
  return `${dm.dia === 1 ? "1º" : dm.dia} de ${(MESES[dm.mes - 1] ?? "").toLowerCase()}`;
}

/** Meses (1 a 12) cobertos pelo defeso. */
export function mesesDoDefeso(d: Defeso): number[] {
  const meses: number[] = [];
  let m = d.inicio.mes;
  for (let i = 0; i < 12; i++) {
    meses.push(m);
    if (m === d.fim.mes) break;
    m = (m % 12) + 1;
  }
  return meses;
}
