/**
 * Leis da pesca (Câmara, Senado e governo). Parte que pode ir para o navegador.
 */
import { normalizePortariaText } from "./portarias";

export const LEIS_REFRESH_MS = 5 * 60 * 1000;
/** Quantas aparecem no bloco quando ninguém buscou nada. */
export const LEIS_DESTAQUE = 3;

const PESCA_RE =
  /\b(pesca|pescas|pesqueir[oa]s?|pescador(es)?|pescadoras?|defeso|rgp|aquicultura|piscicultura|aquicultor(es)?|marisqueir[oa]s?|caranguej\w*|camar(ao|oes)|lagosta|peixes?|pescado)\b/;

const LEI_RE =
  /\b(lei|leis|projetos? de lei|pl|plp|pec|medida provisoria|mp|decreto|sanciona\w*|sancao|aprova\w*|vota\w*|tramita\w*|comissao|plenario|camara|senado|congresso|deputad[oa]s?|senador(a|es)?|relator\w*|proposta|emenda)\b/;

/** É notícia sobre lei/projeto e fala de pesca? */
export function eLeiDaPesca(texto: string): boolean {
  const t = normalizePortariaText(texto);
  return PESCA_RE.test(t) && LEI_RE.test(t);
}

/** Buscas no Google Notícias, só em sites oficiais (Congresso e governo). */
export function consultasLeis(term?: string): string[] {
  const pesca = '(pesca OR pescador OR pescadores OR defeso OR "pesca artesanal" OR aquicultura)';
  const lei = '("projeto de lei" OR lei OR PL OR sanciona OR aprova)';
  if (!term) {
    return [
      `${pesca} ${lei} site:camara.leg.br when:180d`,
      `${pesca} ${lei} site:senado.leg.br when:180d`,
      `${pesca} ${lei} site:leg.br when:90d`,
      `${pesca} ("nova lei" OR sanciona OR "lei nº") site:gov.br when:180d`,
    ];
  }
  const t = term.trim();
  return [
    `${t} ${pesca} site:camara.leg.br`,
    `${t} ${pesca} site:senado.leg.br`,
    `${t} ${pesca} ${lei} site:leg.br`,
    `${t} ${pesca} ${lei} site:gov.br`,
  ];
}

export function camaraBuscaUrl(term: string): string {
  const q = encodeURIComponent(term.trim() || "pesca artesanal");
  return `https://www.camara.leg.br/busca-portal?contextoBusca=BuscaProposicoes&pagina=1&order=data&abaEspecifica=true&q=${q}`;
}

export function senadoBuscaUrl(term: string): string {
  const q = encodeURIComponent(term.trim() || "pesca artesanal");
  return `https://www25.senado.leg.br/web/atividade/materias/-/materia/pesquisa?texto=${q}`;
}

export const DICAS_LEIS = [
  "Use poucas palavras (ex.: “seguro-defeso”, “aposentadoria pescador”, “carteira de pescador”).",
  "Para um projeto, coloque o número (ex.: “PL 1234”).",
  "Confira se as palavras estão escritas certo.",
  "Troque por palavras parecidas (ex.: “RGP” ou “registro de pescador”).",
];
