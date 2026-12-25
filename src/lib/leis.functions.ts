import { createServerFn } from "@tanstack/react-start";
import { listaLeis } from "./listas.server";

export const getLeisPesca = createServerFn({ method: "GET" })
  .inputValidator((input: { term?: string }) => {
    const term = typeof input?.term === "string" ? input.term.trim() : "";
    if (term.length > 120) throw new Error("Digite até 120 caracteres para buscar.");
    return { term };
  })
  .handler(async ({ data }) => listaLeis(data.term || undefined));
