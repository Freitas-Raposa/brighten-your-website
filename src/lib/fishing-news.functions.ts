import { createServerFn } from "@tanstack/react-start";
import { listaCapa } from "./listas.server";

export const getFishingNews = createServerFn({ method: "GET" }).handler(async () => {
  return listaCapa();
});