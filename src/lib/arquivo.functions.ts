import { createServerFn } from "@tanstack/react-start";
import { CATEGORY_ORDER, type NewsCategory } from "./fishing-news";
import type { FiltroArquivo, FiltroSelo } from "./arquivo";
import { consultarArquivo } from "./arquivo.server";
import { listaCapa } from "./listas.server";

export const getArquivo = createServerFn({ method: "GET" })
  .inputValidator((input: FiltroArquivo): FiltroArquivo => {
    const selos: FiltroSelo[] = ["todas", "oficial", "nao_confirmada"];
    const categoria = CATEGORY_ORDER.includes(input?.categoria as NewsCategory)
      ? input.categoria
      : "todas";
    return {
      q: typeof input?.q === "string" ? input.q.slice(0, 120) : "",
      categoria,
      selo: selos.includes(input?.selo) ? input.selo : "todas",
      pagina: Number.isInteger(input?.pagina) && input.pagina > 0 ? input.pagina : 1,
    };
  })
  .handler(async ({ data }) => {
    await listaCapa(); // garante que o que está na capa agora já está guardado
    return consultarArquivo(data);
  });
