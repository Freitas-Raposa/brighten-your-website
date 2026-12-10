import { queryOptions } from "@tanstack/react-query";
import { getAcompanhamento, getCidade } from "./acompanhamento.functions";
import { ACOMPANHAMENTO_REFRESH_MS, type TopicId } from "./acompanhamento";

export const acompanhamentoQueryOptions = (topic: TopicId) =>
  queryOptions({
    queryKey: ["acompanhamento", topic],
    queryFn: () => getAcompanhamento({ data: { topic } }),
    staleTime: 2 * 60 * 1000,
    refetchInterval: ACOMPANHAMENTO_REFRESH_MS,
    refetchOnWindowFocus: true,
  });

export const cidadeQueryOptions = (city: string) =>
  queryOptions({
    queryKey: ["acompanhamento-cidade", city],
    queryFn: () => getCidade({ data: { city } }),
    staleTime: 2 * 60 * 1000,
    refetchInterval: ACOMPANHAMENTO_REFRESH_MS,
    refetchOnWindowFocus: true,
  });
