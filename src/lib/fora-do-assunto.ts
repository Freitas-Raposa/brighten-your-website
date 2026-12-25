/**
 * O que não é da pesca brasileira fica de fora do Radar (25/12/2026):
 *  1) cidades de Minas chamadas Piracema e Pescador (previsão do tempo, Diário Oficial...);
 *  2) jornal de outro país que não fala do Brasil;
 *  3) publicação de rede social, que não é notícia conferida.
 */
export interface Conferir {
  title: string;
  source: string;
  sourceUrl?: string | undefined;
}

const norm = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function dominio(url: string | undefined): string {
  try {
    return url ? new URL(url).hostname.toLowerCase().replace(/^www\./, "") : "";
  } catch {
    return "";
  }
}

const REDES = /(^|\.)(instagram|facebook|tiktok|threads|twitter|kwai)\.(com|net)$|^x\.com$/;
const NOME_REDE = /^(instagram|facebook|tiktok|threads|twitter|kwai)$/;

/** Finais de endereço de 2 letras usados por sites do mundo todo, inclusive brasileiros. */
const FINAL_GENERICO = new Set(["br", "tv", "co", "io", "me", "ai", "cc", "ws", "fm", "am", "la"]);
/** Veículos de fora com endereço .com ou parecido. */
const VEICULO_DE_FORA =
  /^(vietnam\.vn|democrata|africa defense forum|balai cabo verde|alentejo ilustrado|acoriano oriental|rtp( .*)?|noticias u\.porto|pravda.*)$/;

const ORGAO_DA_CIDADE =
  /\b(prefeitura|camara|poder legislativo)( municipal)?( municipal)? de (piracema|pescador)\b/;

export function foraDoAssunto({ title, source, sourceUrl }: Conferir): boolean {
  const titulo = norm(title);
  const fonte = norm(source).trim();
  const site = dominio(sourceUrl);

  if (REDES.test(site) || NOME_REDE.test(fonte)) return true;

  if (ORGAO_DA_CIDADE.test(fonte) || ORGAO_DA_CIDADE.test(titulo)) return true;
  if (/(^|\.)(piracema|pescador)\.mg\.(gov|leg)\.br$/.test(site)) return true;
  if (/\b(piracema|pescador)\s*[-(/,]\s*(mg|minas gerais)\b/.test(titulo)) return true;
  if (/\bprevisao do tempo\b/.test(titulo) && /\bpiracema\b/.test(titulo)) return true;

  const final = site.split(".").pop() ?? "";
  const deFora =
    (final.length === 2 && !FINAL_GENERICO.has(final)) ||
    (final !== "br" && VEICULO_DE_FORA.test(fonte)) ||
    /^pravda/.test(site);
  return deFora && !/\bbrasil(eir[oa]s?)?\b/.test(titulo);
}
