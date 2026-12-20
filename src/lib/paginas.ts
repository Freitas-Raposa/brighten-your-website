/** Páginas fixas do site, para a busca interna (Tarefa 26) e a página de erro (Tarefa 32). */
export interface PaginaDoSite {
  caminho: string;
  titulo: string;
  resumo: string;
  palavras: string;
}

export const PAGINAS_DO_SITE: PaginaDoSite[] = [
  {
    caminho: "/seguro-defeso",
    titulo: "Guia completo do Seguro-Defeso",
    resumo: "Quem tem direito, documentos, valor, prazo, recurso e por que não recebi.",
    palavras: "seguro defeso direito documentos prazo recurso negado pendente valor parcela mte",
  },
  {
    caminho: "/entrevista-seguro-defeso",
    titulo: "Entrevista do Seguro-Defeso no Maranhão",
    resumo: "Cidades de cada ciclo, datas e normas.",
    palavras: "entrevista fase presencial fundacentro cidades municipios maranhao",
  },
  {
    caminho: "/prazo",
    titulo: "Meu prazo do Seguro-Defeso",
    resumo: "Escolha estado e cidade e veja quando o pedido abre e fecha.",
    palavras: "prazo pedido seguro defeso quando pedir abre fecha dias faltam calculadora data",
  },
  {
    caminho: "/calendario-defesos",
    titulo: "Calendário dos defesos",
    resumo: "Defesos por estado e por mês, com a fonte oficial.",
    palavras: "calendario defeso piracema camarao mes estado periodo",
  },
  {
    caminho: "/mapa-entrevistas",
    titulo: "Mapa das entrevistas no Maranhão",
    resumo: "Toque na sua cidade para ver a situação.",
    palavras: "mapa entrevista cidades maranhao",
  },
  {
    caminho: "/guia/seguro-defeso-maranhao",
    titulo: "Seguro-Defeso no Maranhão",
    resumo: "Guia do Seguro-Defeso para o Maranhão.",
    palavras: "seguro defeso maranhao guia",
  },
  {
    caminho: "/guia/rgp-suspenso-reativacao",
    titulo: "RGP suspenso: como reativar",
    resumo: "O que fazer com o RGP suspenso.",
    palavras: "rgp suspenso reativar reativacao carteira pescador registro geral da pesca",
  },
  {
    caminho: "/alertas",
    titulo: "Receber avisos da minha cidade",
    resumo: "Aviso de prazo e entrevista por WhatsApp ou e-mail.",
    palavras: "aviso alerta notificacao whatsapp email prazo",
  },
  {
    caminho: "/anuncie",
    titulo: "Anuncie no Radar da Pesca",
    resumo: "Formatos, mídia kit e pedido de orçamento.",
    palavras: "anuncie anuncio propaganda publicidade orcamento empresa",
  },
  {
    caminho: "/privacidade",
    titulo: "Política de Privacidade",
    resumo: "Como medimos as visitas do site.",
    palavras: "privacidade cookies dados analytics medicao visitas",
  },
  {
    caminho: "/arquivo",
    titulo: "Notícias anteriores",
    resumo: "Matérias que já saíram da página inicial.",
    palavras: "arquivo noticias anteriores antigas",
  },
];
