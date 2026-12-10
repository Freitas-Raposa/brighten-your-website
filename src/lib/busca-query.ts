import { queryOptions } from "@tanstack/react-query";
import { getBuscaPesca } from "./busca.functions";

export const buscaPescaQueryOptions = (term: string) =>
  queryOptions({
    queryKey: ["busca-pesca", term],
    queryFn: () => getBuscaPesca({ data: { term } }),
    staleTime: 2 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
  });
