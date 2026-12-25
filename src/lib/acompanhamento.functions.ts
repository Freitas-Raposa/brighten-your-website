import { createServerFn } from "@tanstack/react-start";
import { listaAcompanhamento, listaCidade } from "./listas.server";
import { TOPICS, findMunicipioMA, type TopicId } from "./acompanhamento";

export const getAcompanhamento = createServerFn({ method: "GET" })
  .inputValidator((input: { topic: TopicId }) => {
    if (!TOPICS.some((t) => t.id === input?.topic)) throw new Error("Assunto inválido.");
    return { topic: input.topic };
  })
  .handler(async ({ data }) => listaAcompanhamento(data.topic));

export const getCidade = createServerFn({ method: "GET" })
  .inputValidator((input: { city: string }) => {
    const city = typeof input?.city === "string" ? findMunicipioMA(input.city) : null;
    if (!city) throw new Error("Digite o nome de um município do Maranhão.");
    return { city };
  })
  .handler(async ({ data }) => listaCidade(data.city));
