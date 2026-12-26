/**
 * Notícias escritas pelo próprio Radar, conferidas na página oficial.
 * Entram na capa até a data final e depois ficam só no arquivo.
 */
import type { FishingArticle } from "./fishing-news.server";
import type { Explicacao } from "./explicacao";

const LINK_REAP =
  "https://www.gov.br/mpa/pt-br/assuntos/noticias/mpa-alerta-pescadores-de-todo-o-pais-para-prazo-de-entrega-do-reap";
const ESCRITO_EM = "2026-12-26T17:00:00-03:00";

/** Correção de 26/12/2026: o prazo de 31/12/2026 é do REAP, e não do pedido do Seguro-Defeso. */
const REAP: FishingArticle & { ate: string } = {
  id: "radar-reap-2026",
  title: "REAP: pescadores têm até 31 de dezembro para entregar relatórios de 2021 a 2025",
  summary:
    "Quem não entregar pode ter problema na licença do RGP e no acesso ao Seguro-Defeso. O Maranhão está entre os estados com mais pendências. Este prazo é do REAP, e não do pedido do seguro.",
  source: "Ministério da Pesca e Aquicultura",
  sourceUrl: "https://www.gov.br/mpa",
  url: LINK_REAP,
  publishedAt: new Date(ESCRITO_EM).toISOString(),
  category: "seguro_defeso",
  official: true,
  ate: "2027-01-01T00:00:00-03:00",
};

export function avisosAtivos(agora: number = Date.now()): FishingArticle[] {
  return [REAP].filter((a) => agora < Date.parse(a.ate)).map(({ ate: _ate, ...a }) => a);
}

/** Explicações que já vêm prontas com os avisos. A que for escrita no painel vale mais. */
export const EXPLICACOES_DOS_AVISOS: Explicacao[] = [
  {
    id: "radar-reap-2026",
    url: LINK_REAP,
    titulo: REAP.title,
    oQueMuda:
      "O REAP dos anos de 2021 a 2025 precisa ser entregue até 31/12/2026, segundo alerta do MPA de 22/12/2026.",
    oQueNaoMuda:
      "O prazo para pedir o Seguro-Defeso não termina em 31 de dezembro. O pedido é feito de 30 dias antes até 90 dias depois do início do defeso.",
    oQueFazer: "Confira se falta algum relatório de 2021 a 2025 e entregue antes do fim do prazo.",
    fonte: "Regra do pedido do Seguro-Defeso: Ministério do Trabalho e Emprego",
    dataFonte: "2026-10-09",
    linkFonte:
      "https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/2026/outubro/pescadores-tem-prazo-ampliado-para-solicitar-o-seguro-defeso",
    conferidoEm: new Date(ESCRITO_EM).toISOString(),
  },
];
