import { queryOptions } from "@tanstack/react-query";
import { getLeisPesca } from "./leis.functions";
import { LEIS_REFRESH_MS } from "./leis";

export const leisPescaQueryOptions = (term = "") =>
  queryOptions({
    queryKey: ["leis-pesca", term],
    queryFn: () => getLeisPesca({ data: { term } }),
    staleTime: 2 * 60 * 1000,
    refetchInterval: term ? false : LEIS_REFRESH_MS,
    refetchOnWindowFocus: !term,
  });
