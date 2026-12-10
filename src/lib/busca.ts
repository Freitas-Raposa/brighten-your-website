/**
 * Busca livre sobre a pesca (parte que pode ir para o navegador).
 */
import { normalizePortariaText } from "./portarias";

const STOP = new Set([
  "a", "o", "as", "os", "de", "do", "da", "dos", "das", "e", "em", "no", "na", "nos", "nas", "para", "pra", "por",
  "com", "sobre", "um", "uma", "que", "qual", "quais", "quando", "como", "onde", "porque", "por que", "eu", "meu",
  "minha", "vai", "vou", "tem", "ter", "sera", "esta", "ja", "ainda", "noticia", "noticias", "saber", "quero",
]);

/** Palavras que importam na busca (sem acento, sem palavras vazias). */
export function palavrasChave(term: string): string[] {
  return normalizePortariaText(term)
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !STOP.has(w) && (w.length > 2 || /^\d+$/.test(w)));
}

/** Sugestões de busca mais curtas quando nada foi encontrado. */
export function sugestoesDeBusca(term: string): string[] {
  const palavras = palavrasChave(term);
  const out: string[] = [];
  if (palavras.length > 3) out.push(palavras.slice(0, 3).join(" "));
  if (palavras.length > 1) out.push(palavras.slice(0, 2).join(" "));
  if (palavras.length >= 1 && !palavras.includes("maranhao")) out.push(`${palavras.slice(0, 2).join(" ")} maranhao`);
  if (palavras.length === 1) out.push(`${palavras[0]} pesca`);
  return [...new Set(out)].filter((s) => s && normalizePortariaText(s) !== normalizePortariaText(term)).slice(0, 3);
}

export const DICAS_BUSCA = [
  "Use poucas palavras, só as mais importantes (ex.: “defeso camarão”, “entrevista Raposa”).",
  "Confira se as palavras estão escritas certo.",
  "Para portaria, coloque o número (ex.: “portaria 75”).",
  "Troque palavras por outras parecidas (ex.: “carteira de pescador” ou “RGP”).",
  "Evite frases longas e perguntas inteiras.",
];

export function buscaGoogleUrl(term: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(`${term} pesca`)}`;
}
