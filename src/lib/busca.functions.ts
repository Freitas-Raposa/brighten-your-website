import { createServerFn } from "@tanstack/react-start";
import { fetchBuscaPesca } from "./busca.server";

export const getBuscaPesca = createServerFn({ method: "GET" })
  .inputValidator((input: { term: string }) => {
    if (typeof input?.term !== "string" || !input.term.trim() || input.term.length > 120) {
      throw new Error("Digite até 120 caracteres para buscar.");
    }
    return { term: input.term.trim() };
  })
  .handler(async ({ data }) => fetchBuscaPesca(data.term));
