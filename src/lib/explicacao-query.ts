import { queryOptions } from "@tanstack/react-query";
import { getExplicacoes } from "./explicacao.functions";

export const explicacoesQueryOptions = queryOptions({
  queryKey: ["explicacoes"],
  queryFn: () => getExplicacoes(),
  staleTime: 60 * 1000,
  refetchOnWindowFocus: true,
});
