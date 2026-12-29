/**
 * Proteções do servidor (29/12/2026): endereço de quem pede, tamanho do envio,
 * cabeçalhos de segurança e limite das buscas no Google Notícias.
 */

/**
 * IP de quem fez o pedido. O nginx do VPS põe o IP verdadeiro no FIM do x-forwarded-for;
 * o começo da lista é escrito pelo próprio visitante e serviria para fugir dos limites.
 */
export function ipDe(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

/** Lê um JSON pequeno. Passou do limite (ou não é um objeto): devolve null, sem encher a memória. */
export async function lerJsonLimitado(
  request: Request,
  maximo = 16 * 1024,
): Promise<Record<string, unknown> | null> {
  if (
    Number(request.headers.get("content-length") ?? 0) > maximo ||
    !request.body
  )
    return null;
  const leitor = request.body.getReader();
  const partes: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      total += value.byteLength;
      if (total > maximo) {
        await leitor.cancel();
        return null;
      }
      partes.push(value);
    }
    const v = JSON.parse(Buffer.concat(partes).toString("utf8")) as unknown;
    return v && typeof v === "object" && !Array.isArray(v)
      ? (v as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

const CABECALHOS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  // Outro site não pode mostrar o Radar dentro dele (golpe do clique enganoso).
  "x-frame-options": "SAMEORIGIN",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), payment=()",
  "strict-transport-security": "max-age=15552000",
};

/** Acrescenta os cabeçalhos de segurança que ainda não estiverem na resposta. */
export function comCabecalhos(resposta: Response): Response {
  let r = resposta;
  try {
    r.headers.set("x-content-type-options", "nosniff");
  } catch {
    // resposta com cabeçalhos travados (ex.: redirecionamento): faz uma cópia
    r = new Response(resposta.body, resposta);
  }
  for (const [nome, valor] of Object.entries(CABECALHOS)) {
    if (!r.headers.has(nome)) r.headers.set(nome, valor);
  }
  return r;
}

/* ---------- buscas digitadas pelos visitantes ---------- */

const VALIDADE_BUSCA_MS = 10 * 60 * 1000;
const MAX_BUSCAS_GUARDADAS = 300;
/** Buscas NOVAS por minuto, somando todos os visitantes: acima disso o Google bloquearia o site. */
export const MAX_BUSCAS_POR_MINUTO = 40;

const buscas = new Map<string, { ate: number; valor: Promise<unknown> }>();
let novas: number[] = [];

/** Repetiu a mesma busca: responde com a guardada. Passou do limite por minuto: devolve null. */
export function buscaGuardada<T extends { unavailable: boolean }>(
  chave: string,
  buscar: () => Promise<T>,
  agora = Date.now(),
): Promise<T> | null {
  const atual = buscas.get(chave);
  if (atual && atual.ate > agora) return atual.valor as Promise<T>;

  novas = novas.filter((t) => agora - t < 60 * 1000);
  if (novas.length >= MAX_BUSCAS_POR_MINUTO) return null;
  novas.push(agora);

  const valor = buscar();
  buscas.delete(chave);
  buscas.set(chave, { ate: agora + VALIDADE_BUSCA_MS, valor });
  // Cheio: sai a mais antiga.
  if (buscas.size > MAX_BUSCAS_GUARDADAS)
    buscas.delete(buscas.keys().next().value!);
  // Busca que falhou não fica guardada.
  const esquecer = () => {
    if (buscas.get(chave)?.valor === valor) buscas.delete(chave);
  };
  valor.then((v) => v.unavailable && esquecer(), esquecer);
  return valor;
}
