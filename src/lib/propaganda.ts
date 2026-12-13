/**
 * Propagandas do site (imagens e vídeos curtos), enviadas pela página /admin.
 * Este arquivo roda no navegador e no servidor: só regras e tipos, nada de disco.
 */

export type TipoMidia = "imagem" | "video";

export interface Propaganda {
  id: string;
  tipo: TipoMidia;
  /** Nome do arquivo guardado na pasta de mídia do servidor. */
  arquivo: string;
  titulo: string;
  /** Endereço aberto ao tocar na propaganda (opcional). */
  link: string;
  criadoEm: string;
}

export const LIMITES = {
  imagem: { maxArquivos: 6, maxBytes: 8 * 1024 * 1024 },
  video: { maxArquivos: 2, maxBytes: 50 * 1024 * 1024 },
} as const;

/** Formatos aceitos. SVG fica de fora de propósito (pode carregar código). */
export const EXTENSOES: Record<string, { tipo: TipoMidia; mime: string }> = {
  jpg: { tipo: "imagem", mime: "image/jpeg" },
  jpeg: { tipo: "imagem", mime: "image/jpeg" },
  png: { tipo: "imagem", mime: "image/png" },
  webp: { tipo: "imagem", mime: "image/webp" },
  gif: { tipo: "imagem", mime: "image/gif" },
  mp4: { tipo: "video", mime: "video/mp4" },
  webm: { tipo: "video", mime: "video/webm" },
  mov: { tipo: "video", mime: "video/quicktime" },
};

export const ACCEPT_ATTR = Object.keys(EXTENSOES)
  .map((ext) => `.${ext}`)
  .join(",");

export function extensaoDe(nome: string): string {
  const m = /\.([a-z0-9]+)$/i.exec(nome.trim());
  return m?.[1]?.toLowerCase() ?? "";
}

export function tipoDoArquivo(nome: string): TipoMidia | null {
  return EXTENSOES[extensaoDe(nome)]?.tipo ?? null;
}

export function formatarMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0).replace(".", ",")} MB`;
}

/** Aceita só http(s). Sem protocolo, completa com https://. Vazio continua vazio. */
export function normalizarLink(valor: string): string | null {
  const texto = valor.trim();
  if (!texto) return "";
  const comProtocolo = /^[a-z][a-z0-9+.-]*:/i.test(texto) ? texto : `https://${texto}`;
  try {
    const url = new URL(comProtocolo);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Confere se um arquivo novo cabe nos limites. Devolve a mensagem de erro ou null. */
export function validarEnvio(
  nome: string,
  tamanho: number,
  existentes: Pick<Propaganda, "tipo">[],
): string | null {
  const tipo = tipoDoArquivo(nome);
  if (!tipo) return "Formato não aceito. Use foto JPG, PNG, WEBP ou GIF, ou vídeo MP4, WEBM ou MOV.";
  const limite = LIMITES[tipo];
  if (tamanho <= 0) return "O arquivo está vazio.";
  if (tamanho > limite.maxBytes) {
    return `${tipo === "video" ? "Vídeo" : "Imagem"} muito grande (${formatarMB(tamanho)}). O máximo é ${formatarMB(limite.maxBytes)}.`;
  }
  const quantos = existentes.filter((p) => p.tipo === tipo).length;
  if (quantos >= limite.maxArquivos) {
    return tipo === "video"
      ? `Já existem ${limite.maxArquivos} vídeos. Apague um antes de enviar outro.`
      : `Já existem ${limite.maxArquivos} imagens. Apague uma antes de enviar outra.`;
  }
  return null;
}

export function urlDaMidia(p: Pick<Propaganda, "arquivo">): string {
  return `/midia/${encodeURIComponent(p.arquivo)}`;
}

/** Só nomes gerados pelo próprio site: evita pedir arquivos fora da pasta. */
export function nomeDeArquivoSeguro(nome: string): boolean {
  return /^[a-z0-9-]{8,64}\.[a-z0-9]{2,5}$/.test(nome) && extensaoDe(nome) in EXTENSOES;
}
