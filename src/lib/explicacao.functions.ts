import { createServerFn } from "@tanstack/react-start";
import { lerExplicacoes } from "./explicacao.server";
import { EXPLICACOES_DOS_AVISOS } from "./avisos-radar";

export const getExplicacoes = createServerFn({ method: "GET" }).handler(async () => {
  const doPainel = await lerExplicacoes();
  const escritas = new Set(doPainel.map((e) => e.url));
  return [...doPainel, ...EXPLICACOES_DOS_AVISOS.filter((e) => !escritas.has(e.url))];
});
