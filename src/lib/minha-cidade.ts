/** Tarefa 24 — cidade/estado favorito guardado só no aparelho da pessoa. */
export interface Favorito {
  estado: string;
  cidade: string;
}

const CHAVE = "radar-minha-cidade";

export function lerFavorito(): Favorito | null {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? "null") as Favorito | null;
    return v && typeof v.estado === "string"
      ? { estado: v.estado, cidade: String(v.cidade ?? "") }
      : null;
  } catch {
    return null;
  }
}

export function guardarFavorito(f: Favorito | null): void {
  try {
    if (f) localStorage.setItem(CHAVE, JSON.stringify(f));
    else localStorage.removeItem(CHAVE);
  } catch {
    /* navegador sem armazenamento: só não lembra */
  }
}
