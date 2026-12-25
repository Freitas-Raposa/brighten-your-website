import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { FiltroArquivo } from "./arquivo";
import { getArquivo } from "./arquivo.functions";

export const FILTRO_INICIAL: FiltroArquivo = {
  q: "",
  categoria: "todas",
  selo: "todas",
  pagina: 1,
};

export const arquivoQueryOptions = (filtro: FiltroArquivo) =>
  queryOptions({
    queryKey: ["arquivo", filtro],
    queryFn: () => getArquivo({ data: filtro }),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
