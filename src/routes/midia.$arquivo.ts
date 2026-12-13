import { createFileRoute } from "@tanstack/react-router";

// Entrega as imagens e vídeos guardados na pasta de mídia do servidor.
export const Route = createFileRoute("/midia/$arquivo")({
  server: {
    handlers: {
      GET: async ({ request, params }) =>
        (await import("@/lib/propaganda.server")).servirArquivo(request, params.arquivo),
      HEAD: async ({ request, params }) =>
        (await import("@/lib/propaganda.server")).servirArquivo(request, params.arquivo),
    },
  },
});
