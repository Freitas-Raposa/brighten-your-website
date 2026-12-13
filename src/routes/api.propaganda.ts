import { createFileRoute } from "@tanstack/react-router";

// Lista (GET), envia (POST) e apaga (DELETE) as propagandas. Enviar e apagar pedem a senha do painel.
export const Route = createFileRoute("/api/propaganda")({
  server: {
    handlers: {
      GET: async ({ request }) => (await import("@/lib/propaganda.server")).listarResposta(request),
      POST: async ({ request }) => (await import("@/lib/propaganda.server")).enviarResposta(request),
      DELETE: async ({ request }) => (await import("@/lib/propaganda.server")).apagarResposta(request),
    },
  },
});
