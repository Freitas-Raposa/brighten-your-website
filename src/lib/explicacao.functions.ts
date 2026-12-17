import { createServerFn } from "@tanstack/react-start";
import { lerExplicacoes } from "./explicacao.server";

export const getExplicacoes = createServerFn({ method: "GET" }).handler(async () => {
  return lerExplicacoes();
});
